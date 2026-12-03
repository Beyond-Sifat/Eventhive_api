import app from "./app"
import config from "./config"
import { initDB } from "./config/db"

const port = config.port || 3000



const main = async()=>{

    try{
        initDB()
        app.listen(port,()=>{
            console.log(`server is running on port ${port}`)
        })

    }catch(error){
        console.error("Failed to connect")
    }
}

main()