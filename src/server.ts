// import app from "./app";
// import config from "./config";
// import { initDB } from "./config/db";

// const port = Number(config.port) || 3000;

// const main = async () => {
//     try {
//         await initDB();

//         app.listen(port, () => {
//             console.log(`Server is running on port ${port}`);
//         });
//     } catch (error) {
//         console.error("Failed to start server:", error);
//     }
// };

// main();

import app from "./app";
import config from "./config";
import { initDB } from "./config/db";

// Local development only. Vercel never runs this block.
if (!process.env.VERCEL) {
    const port = Number(config.port) || 3000;

    initDB()
        .then(() => {
            app.listen(port, () => {
                console.log(`Server is running on port ${port}`);
            });
        })
        .catch((error) => {
            console.error("Failed to start server:", error);
        });
}

// Vercel uses this export as the serverless handler
export default app;


// import app from "./app";
// import config from "./config";
// import { initDB } from "./config/db";

// if (!process.env.VERCEL) {
//     const port = Number(config.port) || 3000;
//     initDB()
//         .then(() => app.listen(port, () => console.log(`Server running on port ${port}`)))
//         .catch((error) => console.error("Failed to start server:", error));
// }

// export default app;