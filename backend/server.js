import express from "express";
import dotenv from "dotenv";
import cors from "cors";

// Allow all origins for development

// Layers
// Layers
import PrismaUserRepository from "./repositories/prisma/PrismaUserRepository.js";
import PrismaMaterialRequestRepository from "./repositories/prisma/PrismaMaterialRequestRepository.js";
import InventoryRepository from "./repositories/InventoryRepository.js"; // Type check
import PrismaInventoryRepository from "./repositories/prisma/PrismaInventoryRepository.js";
import AuthService from "./services/AuthService.js";
import MaterialRequestService from "./services/MaterialRequestService.js";
import InventoryService from "./services/InventoryService.js";
import AuthController from "./app_controllers/auth.controller.js";
import MaterialRequestController from "./app_controllers/MaterialRequestController.js";
import InventoryController from "./app_controllers/InventoryController.js";
import createAuthRouter from "./app_routes/auth.routes.js";
import createRequestRouter from "./app_routes/request.routes.js";
import createInventoryRouter from "./app_routes/inventory.routes.js";

dotenv.config();

const app = express();
app.use(cors());

// Middleware
app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

// Dependency Injection Root
const userRepository = new PrismaUserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

const inventoryRepository = new PrismaInventoryRepository();
const inventoryService = new InventoryService(inventoryRepository);
const inventoryController = new InventoryController(inventoryService);

import PrismaStudentRepository from "./repositories/prisma/PrismaStudentRepository.js";
import StudentService from "./services/StudentService.js";
import StudentController from "./app_controllers/StudentController.js";
import createStudentRouter from "./app_routes/student.routes.js";

const studentRepository = new PrismaStudentRepository();
const studentService = new StudentService(studentRepository);
const studentController = new StudentController(studentService);

const materialRequestRepository = new PrismaMaterialRequestRepository();
// Inject InventoryRepo into MaterialRequestService for Review Logic
const materialRequestService = new MaterialRequestService(materialRequestRepository, inventoryRepository);
const materialRequestController = new MaterialRequestController(materialRequestService);

import PrismaSupplierRepository from "./repositories/prisma/PrismaSupplierRepository.js";
import SupplierService from "./services/SupplierService.js";
import PrismaQuotationRepository from "./repositories/prisma/PrismaQuotationRepository.js";
import PurchasingService from "./services/PurchasingService.js";
import PurchasingController from "./app_controllers/PurchasingController.js";
import createPurchasingRouter from "./app_routes/purchasing.routes.js";
import vendorRouter from "./app_routes/vendor.routes.js";
import adminRouter from "./app_routes/admin.routes.js";
import EmailService from "./services/EmailService.js";

const supplierRepository = new PrismaSupplierRepository();
const supplierService = new SupplierService(supplierRepository);
const quotationRepository = new PrismaQuotationRepository();
const emailService = new EmailService();
const purchasingService = new PurchasingService(quotationRepository, supplierRepository, materialRequestRepository, emailService);
const purchasingController = new PurchasingController(supplierService, purchasingService);

// Routes
app.use("/api/auth", createAuthRouter(authController));
app.use("/api/vendor", vendorRouter);
app.use("/api/requests", createRequestRouter(materialRequestController));
app.use("/api/inventory", createInventoryRouter(inventoryController));
app.use("/api/student", createStudentRouter(studentController));
app.use("/api/purchasing", createPurchasingRouter(purchasingController)); // Fixed: Pass controller instance
app.use("/api/admin", adminRouter);

// Health Check
app.get("/health", async (req, res) => {
    try {
        // Optional: Check DB connection here if desired
        res.status(200).json({ status: "OK", timestamp: new Date() });
    } catch (error) {
        res.status(500).json({ status: "ERROR", error: error.message });
    }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});