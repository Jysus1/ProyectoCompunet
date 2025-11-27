package org.icesi.server;

import Chat.*;
import org.icesi.db.DatabaseManager;
import org.icesi.rpc.*;
import org.icesi.service.*;
import com.zeroc.Ice.*;
import com.zeroc.Ice.ObjectAdapter;

// Servidor principal de Ice para el chat
public class IceChatServer {
    private Communicator communicator;
    private DatabaseManager db;
    private ChatServiceCore chatServiceCore;
    private GroupServiceCore groupServiceCore;
    private AudioServiceCore audioServiceCore;
    private UserServiceCore userServiceCore;
    
    public void start(String[] args) {
        int status = 0;
        try {
            // Inicializa Ice
            communicator = Util.initialize(args);
            
            // Crea el adaptador de objetos con WebSockets
            ObjectAdapter adapter = communicator.createObjectAdapterWithEndpoints(
                "ChatAdapter", 
                "ws -h 0.0.0.0 -p 10000"
            );
            
            // Inicializa la base de datos y servicios
            db = new DatabaseManager();
            chatServiceCore = new ChatServiceCore(db);
            groupServiceCore = new GroupServiceCore(db);
            audioServiceCore = new AudioServiceCore(db);
            userServiceCore = new UserServiceCore(db);
            
            // Crea y registra los servants
            ChatServicePrx chatServicePrx = ChatServicePrx.uncheckedCast(
                adapter.add(new ChatServiceI(chatServiceCore, db), Util.stringToIdentity("ChatService"))
            );
            
            GroupServicePrx groupServicePrx = GroupServicePrx.uncheckedCast(
                adapter.add(new GroupServiceI(groupServiceCore, db), Util.stringToIdentity("GroupService"))
            );
            
            AudioServicePrx audioServicePrx = AudioServicePrx.uncheckedCast(
                adapter.add(new AudioServiceI(audioServiceCore, chatServiceCore, db), Util.stringToIdentity("AudioService"))
            );
            
            UserServicePrx userServicePrx = UserServicePrx.uncheckedCast(
                adapter.add(new UserServiceI(userServiceCore, db), Util.stringToIdentity("UserService"))
            );
            
            // Activa el adaptador
            adapter.activate();
            
            System.out.println("╔════════════════════════════════╗");
            System.out.println("║   SERVIDOR ICE DE CHAT         ║");
            System.out.println("╚════════════════════════════════╝");
            System.out.println("[ICE] Servidor iniciado en ws://0.0.0.0:10000");
            System.out.println("[ICE] Servicios disponibles:");
            System.out.println("  - ChatService");
            System.out.println("  - GroupService");
            System.out.println("  - AudioService");
            System.out.println("  - UserService");
            System.out.println("[ICE] Esperando conexiones...\n");
            
            // Espera hasta que se cierre
            communicator.waitForShutdown();
            
        } catch (Exception e) {
            System.err.println("[ICE] Error: " + e.getMessage());
            e.printStackTrace();
            status = 1;
        } finally {
            if (communicator != null) {
                try {
                    communicator.destroy();
                } catch (Exception e) {
                    System.err.println("[ICE] Error cerrando communicator: " + e.getMessage());
                    status = 1;
                }
            }
        }
        System.exit(status);
    }
    
    public static void main(String[] args) {
        IceChatServer server = new IceChatServer();
        server.start(args);
    }
}

