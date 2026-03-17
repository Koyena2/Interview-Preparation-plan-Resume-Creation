const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4']);


require("dotenv").config()

console.log("MONGO_URI:", process.env.MONGO_URI)

const app = require("./app")
const connectToDB = require("./config/database")


async function startServer() {
  try {
    await connectToDB()
    console.log("Connected to Database")

    app.listen(3000, () => {
      console.log("server is running on port 3000")
    })
  } catch (error) {
    console.error("Failed to connect to Database:", error)
  }
}

startServer()