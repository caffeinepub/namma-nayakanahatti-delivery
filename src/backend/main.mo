import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    phone : Text;
    email : Text;
    address : Text;
    vehicleType : ?Text;
    isAvailable : Bool;
    earnings : Float;
  };

  public type User = {
    id : Principal;
    name : Text;
    phone : Text;
    email : Text;
    address : Text;
    role : ?AccessControl.UserRole;
    vehicleType : ?Text;
    isAvailable : Bool;
    earnings : Float;
  };

  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    category : CategoryType;
    price : Float;
    stockQuantity : Nat;
    isAvailable : Bool;
    imageUrl : Text;
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type OrderItem = {
    productId : Nat;
    quantity : Nat;
    price : Float;
  };

  public type CategoryType = {
    #templeKits;
    #groceries;
    #hotMeals;
    #medicines;
  };

  public type OrderStatus = {
    #pending;
    #confirmed;
    #assignedAgent;
    #pickedUp;
    #inTransit;
    #delivered;
    #cancelled;
  };

  public type PaymentMethod = {
    #cash;
    #upi;
    #card;
  };

  public type Order = {
    id : Nat;
    customerId : Principal;
    items : [OrderItem];
    deliveryAddress : Text;
    paymentMethod : PaymentMethod;
    totalAmount : Float;
    status : OrderStatus;
    assignedAgent : ?Principal;
    createdAt : Nat;
    updatedAt : Nat;
  };

  public type SupportTicket = {
    id : Nat;
    customerId : Principal;
    subject : Text;
    description : Text;
    orderId : ?Nat;
    status : TicketStatus;
    createdAt : Nat;
    updatedAt : Nat;
  };

  public type TicketStatus = {
    #open;
    #inProgress;
    #resolved;
  };

  var nextProductId = 1;
  var nextOrderId = 1;
  var nextTicketId = 1;

  let users = Map.empty<Principal, User>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();
  let supportTickets = Map.empty<Nat, SupportTicket>();
  let carts = Map.empty<Principal, List.List<CartItem>>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    // Return null if user not registered (instead of trapping)
    switch (accessControlState.userRoles.get(caller)) {
      case (null) { return null };
      case (?_) {};
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Registration is open to everyone - no pre-existing auth required.
  // The first person to register becomes the Admin automatically.
  // Subsequent users can register as customer (#user) or delivery agent (#guest).
  public shared ({ caller }) func registerUser(name : Text, phone : Text, email : Text, address : Text, role : ?AccessControl.UserRole, vehicleType : ?Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot register");
    };

    // First-ever registration becomes admin
    let assignedRole : AccessControl.UserRole = if (not accessControlState.adminAssigned) {
      accessControlState.adminAssigned := true;
      #admin;
    } else {
      // Existing admins can assign any role; others get user/guest only
      switch (role) {
        case (?#admin) {
          if (not AccessControl.isAdmin(accessControlState, caller)) {
            #user; // silently downgrade to user
          } else {
            #admin;
          };
        };
        case (?r) { r };
        case (null) { #user };
      };
    };

    // Register in access control
    accessControlState.userRoles.add(caller, assignedRole);

    let user : User = {
      id = caller;
      name;
      phone;
      email;
      address;
      role = ?assignedRole;
      vehicleType;
      isAvailable = true;
      earnings = 0.0;
    };
    users.add(caller, user);

    let profile : UserProfile = {
      name;
      phone;
      email;
      address;
      vehicleType;
      isAvailable = true;
      earnings = 0.0;
    };
    userProfiles.add(caller, profile);
  };

  // Product management - admin only
  public shared ({ caller }) func addProduct(name : Text, description : Text, category : CategoryType, price : Float, stockQuantity : Nat, imageUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let product : Product = {
      id = nextProductId;
      name;
      description;
      category;
      price;
      stockQuantity;
      isAvailable = true;
      imageUrl;
    };
    products.add(nextProductId, product);
    nextProductId += 1;
  };

  public shared ({ caller }) func updateProduct(productId : Nat, name : Text, description : Text, category : CategoryType, price : Float, stockQuantity : Nat, isAvailable : Bool, imageUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        let updatedProduct : Product = {
          id = productId;
          name;
          description;
          category;
          price;
          stockQuantity;
          isAvailable;
          imageUrl;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        products.remove(productId);
      };
    };
  };

  // Order placement - authenticated users only
  public shared ({ caller }) func placeOrder(items : [CartItem], deliveryAddress : Text, paymentMethod : PaymentMethod) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    var totalAmount : Float = 0.0;
    let orderItems = List.empty<OrderItem>();

    for (cartItem in items.values()) {
      switch (products.get(cartItem.productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?product) {
          if (product.stockQuantity < cartItem.quantity) {
            Runtime.trap("Insufficient stock for product: " # product.name);
          };
          totalAmount += product.price * cartItem.quantity.toFloat();
          let orderItem : OrderItem = {
            productId = product.id;
            quantity = cartItem.quantity;
            price = product.price;
          };
          orderItems.add(orderItem);

          let updatedProduct : Product = {
            id = product.id;
            name = product.name;
            description = product.description;
            category = product.category;
            price = product.price;
            stockQuantity = product.stockQuantity - cartItem.quantity;
            isAvailable = product.isAvailable;
            imageUrl = product.imageUrl;
          };
          products.add(product.id, updatedProduct);
        };
      };
    };

    let newOrder : Order = {
      id = nextOrderId;
      customerId = caller;
      items = orderItems.toArray();
      deliveryAddress;
      paymentMethod;
      totalAmount;
      status = #pending;
      assignedAgent = null;
      createdAt = 0;
      updatedAt = 0;
    };

    orders.add(nextOrderId, newOrder);
    nextOrderId += 1;
    nextOrderId - 1;
  };

  public shared ({ caller }) func submitSupportTicket(subject : Text, description : Text, orderId : ?Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit support tickets");
    };

    let ticket : SupportTicket = {
      id = nextTicketId;
      customerId = caller;
      subject;
      description;
      orderId;
      status = #open;
      createdAt = 0;
      updatedAt = 0;
    };
    supportTickets.add(nextTicketId, ticket);
    nextTicketId += 1;
    nextTicketId - 1;
  };

  public query ({ caller }) func getUser(userId : Principal) : async User {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own user data");
    };

    switch (users.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user };
    };
  };

  public query ({ caller }) func getAllUsers() : async [User] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    users.values().toArray();
  };

  public query ({ caller }) func getProduct(productId : Nat) : async Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async Order {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let isOwner = caller == order.customerId;
        let isAssignedAgent = switch (order.assignedAgent) {
          case (?agentId) { caller == agentId };
          case (null) { false };
        };
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);

        if (not (isOwner or isAssignedAgent or isAdmin)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };

        order;
      };
    };
  };

  public query ({ caller }) func getSupportTicket(ticketId : Nat) : async SupportTicket {
    switch (supportTickets.get(ticketId)) {
      case (null) { Runtime.trap("Ticket not found") };
      case (?ticket) {
        if (caller != ticket.customerId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own tickets");
        };
        ticket;
      };
    };
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let myOrders = List.empty<Order>();
    for (order in orders.values()) {
      if (order.customerId == caller) {
        myOrders.add(order);
      };
    };
    myOrders.toArray();
  };

  public query ({ caller }) func getAgentOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let agentOrders = List.empty<Order>();
    for (order in orders.values()) {
      switch (order.assignedAgent) {
        case (?agentId) {
          if (agentId == caller) {
            agentOrders.add(order);
          };
        };
        case (null) {};
      };
    };
    agentOrders.toArray();
  };

  public query ({ caller }) func getAllSupportTickets() : async [SupportTicket] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all tickets");
    };
    supportTickets.values().toArray();
  };

  public query ({ caller }) func getMySupportTickets() : async [SupportTicket] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tickets");
    };

    let myTickets = List.empty<SupportTicket>();
    for (ticket in supportTickets.values()) {
      if (ticket.customerId == caller) {
        myTickets.add(ticket);
      };
    };
    myTickets.toArray();
  };

  public shared ({ caller }) func updateProductStock(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update stock");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        let updatedProduct : Product = {
          id = product.id;
          name = product.name;
          description = product.description;
          category = product.category;
          price = product.price;
          stockQuantity = quantity;
          isAvailable = product.isAvailable;
          imageUrl = product.imageUrl;
        };
        products.add(productId, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update orders");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);
        let isAssignedAgent = switch (order.assignedAgent) {
          case (?agentId) { caller == agentId };
          case (null) { false };
        };

        if (not (isAdmin or isAssignedAgent)) {
          Runtime.trap("Unauthorized: Can only update orders assigned to you");
        };

        let updatedOrder : Order = {
          id = order.id;
          customerId = order.customerId;
          items = order.items;
          deliveryAddress = order.deliveryAddress;
          paymentMethod = order.paymentMethod;
          totalAmount = order.totalAmount;
          status;
          assignedAgent = order.assignedAgent;
          createdAt = order.createdAt;
          updatedAt = 0;
        };
        orders.add(orderId, updatedOrder);

        switch (status) {
          case (#delivered) {
            switch (order.assignedAgent) {
              case (?agentId) {
                switch (users.get(agentId)) {
                  case (?agent) {
                    let updatedAgent : User = {
                      id = agent.id;
                      name = agent.name;
                      phone = agent.phone;
                      email = agent.email;
                      address = agent.address;
                      role = agent.role;
                      vehicleType = agent.vehicleType;
                      isAvailable = agent.isAvailable;
                      earnings = agent.earnings + order.totalAmount * 0.1;
                    };
                    users.add(agentId, updatedAgent);
                  };
                  case (null) {};
                };
              };
              case (null) {};
            };
          };
          case (_) {};
        };
      };
    };
  };

  public shared ({ caller }) func assignAgentToOrder(orderId : Nat, agentId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can assign agents");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        switch (users.get(agentId)) {
          case (null) { Runtime.trap("Agent not found") };
          case (?agent) {
            if (not agent.isAvailable) {
              Runtime.trap("Agent is not available");
            };
          };
        };

        let updatedOrder : Order = {
          id = order.id;
          customerId = order.customerId;
          items = order.items;
          deliveryAddress = order.deliveryAddress;
          paymentMethod = order.paymentMethod;
          totalAmount = order.totalAmount;
          status = #assignedAgent;
          assignedAgent = ?agentId;
          createdAt = order.createdAt;
          updatedAt = 0;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func updateAgentAvailability(agentId : Principal, isAvailable : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update availability");
    };

    if (caller != agentId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only update your own availability");
    };

    switch (users.get(agentId)) {
      case (null) { Runtime.trap("Agent not found") };
      case (?agent) {
        let updatedAgent : User = {
          id = agent.id;
          name = agent.name;
          phone = agent.phone;
          email = agent.email;
          address = agent.address;
          role = agent.role;
          vehicleType = agent.vehicleType;
          isAvailable;
          earnings = agent.earnings;
        };
        users.add(agentId, updatedAgent);
      };
    };
  };

  public shared ({ caller }) func updateTicketStatus(ticketId : Nat, status : TicketStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update ticket status");
    };

    switch (supportTickets.get(ticketId)) {
      case (null) { Runtime.trap("Ticket not found") };
      case (?ticket) {
        let updatedTicket : SupportTicket = {
          id = ticket.id;
          customerId = ticket.customerId;
          subject = ticket.subject;
          description = ticket.description;
          orderId = ticket.orderId;
          status;
          createdAt = ticket.createdAt;
          updatedAt = 0;
        };
        supportTickets.add(ticketId, updatedTicket);
      };
    };
  };

  public query ({ caller }) func getAnalytics() : async {
    totalOrders : Nat;
    totalRevenue : Float;
    ordersByCategory : [(CategoryType, Nat)];
  } {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view analytics");
    };

    var totalRevenue : Float = 0.0;
    var templeKitsCount : Nat = 0;
    var groceriesCount : Nat = 0;
    var hotMealsCount : Nat = 0;
    var medicinesCount : Nat = 0;

    for (order in orders.values()) {
      totalRevenue += order.totalAmount;
      for (item in order.items.values()) {
        switch (products.get(item.productId)) {
          case (?product) {
            switch (product.category) {
              case (#templeKits) { templeKitsCount += 1 };
              case (#groceries) { groceriesCount += 1 };
              case (#hotMeals) { hotMealsCount += 1 };
              case (#medicines) { medicinesCount += 1 };
            };
          };
          case (null) {};
        };
      };
    };

    {
      totalOrders = orders.size();
      totalRevenue;
      ordersByCategory = [
        (#templeKits, templeKitsCount),
        (#groceries, groceriesCount),
        (#hotMeals, hotMealsCount),
        (#medicines, medicinesCount),
      ];
    };
  };

  public query ({ caller }) func getAgentStats(agentId : Principal) : async {
    deliveriesCompleted : Nat;
    totalEarnings : Float;
  } {
    if (caller != agentId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own stats");
    };

    var deliveriesCompleted : Nat = 0;
    for (order in orders.values()) {
      switch (order.assignedAgent) {
        case (?id) {
          if (id == agentId and order.status == #delivered) {
            deliveriesCompleted += 1;
          };
        };
        case (null) {};
      };
    };

    let earnings = switch (users.get(agentId)) {
      case (?agent) { agent.earnings };
      case (null) { 0.0 };
    };

    {
      deliveriesCompleted;
      totalEarnings = earnings;
    };
  };
};
