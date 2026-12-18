import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import express, { type ErrorRequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { ZodError } from "zod";
import authRoutes from "./routes/auth";
import memberRoutes from "./routes/members";
import publicGymRoutes from "./routes/public-gym";
import seoRoutes from "./routes/seo";

if(process.env.NODE_ENV==="production"&&(!process.env.JWT_ACCESS_SECRET||!process.env.JWT_REFRESH_SECRET)){
  throw new Error("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured in production.");
}
const app=express();
const port=Number(process.env.API_PORT??4000);
const allowedOrigins=(process.env.WEB_ORIGIN??"http://localhost:3000,http://localhost:3001").split(",").map(value=>value.trim());
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({origin(origin,callback){if(!origin||allowedOrigins.includes(origin))return callback(null,true);return callback(new Error("Origin is not allowed by CORS."))},credentials:true}));
app.use(express.json({limit:"1mb"}));
app.use(cookieParser());
app.use(rateLimit({windowMs:15*60*1000,limit:300,standardHeaders:"draft-8",legacyHeaders:false}));
app.get("/api/v1/health",(_req,res)=>res.json({status:"ok",service:"gymos-api"}));

const authLimiter=rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:"draft-8",legacyHeaders:false,message:{error:"Too many account requests. Try again later."}});
app.use("/api/v1/auth",authLimiter,authRoutes);
app.use("/api/v1/members",memberRoutes);
app.use("/api/v1/public/gyms",rateLimit({windowMs:15*60*1000,limit:40,standardHeaders:"draft-8",legacyHeaders:false}),publicGymRoutes);
app.use("/api/v1/seo",seoRoutes);

const openApi={openapi:"3.0.3",info:{title:"GymOS API",version:"1.0.0",description:"Versioned GymOS API. Gym context is derived from the authenticated access token."},servers:[{url:"/"}],paths:{
"/api/v1/health":{get:{summary:"Health check",responses:{"200":{description:"Service is available."}}}},
"/api/v1/auth/register":{post:{summary:"Register a gym owner and trial workspace",responses:{"201":{description:"Owner and gym workspace created."},"409":{description:"Email already exists."}}}},
"/api/v1/auth/login":{post:{summary:"Sign in",responses:{"200":{description:"Access token and refresh cookie issued."},"401":{description:"Invalid credentials."}}}},
"/api/v1/auth/refresh":{post:{summary:"Rotate the refresh token",responses:{"200":{description:"Token rotated."},"401":{description:"Refresh token is invalid."}}}},
"/api/v1/members":{get:{summary:"List tenant members",security:[{bearerAuth:[]}],responses:{"200":{description:"Tenant-scoped member page."}}},post:{summary:"Create a tenant member",security:[{bearerAuth:[]}],responses:{"201":{description:"Member created."}}}}
},components:{securitySchemes:{bearerAuth:{type:"http",scheme:"bearer",bearerFormat:"JWT"}}}};
app.use("/api/docs",swaggerUi.serve,swaggerUi.setup(openApi));

const errors:ErrorRequestHandler=(error,req,res,_next)=>{
  if(error instanceof ZodError)return res.status(400).json({error:"Request validation failed.",details:error.issues.map(issue=>({path:issue.path.join("."),message:issue.message}))});
  if(typeof error==="object"&&error!==null&&"code"in error&&(error as {code?:string}).code==="P2002")return res.status(409).json({error:"A record with this value already exists."});
  const status=typeof error==="object"&&error!==null&&"statusCode"in error?Number((error as {statusCode:number}).statusCode):500;
  if(status>=500)console.error("API error",req.method,req.path,error);
  return res.status(status>=400&&status<600?status:500).json({error:status>=500?"An unexpected server error occurred.":(error instanceof Error?error.message:"Request failed.")});
};
app.use(errors);
app.listen(port,()=>console.log("GymOS API listening on port "+port));
export {app};


