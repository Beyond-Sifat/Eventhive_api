import app from "./app"
import { initDB } from "./config/db"

const port = process.env.PORT || 3000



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