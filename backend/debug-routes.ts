import app from "./src/app";

function printRoutes(stack: any[], prefix = "") {
  stack.forEach((layer: any) => {
    if (layer.route) {
      const methods = Object.keys(layer.route.methods).join(",").toUpperCase();
      console.log(`${methods} ${prefix}${layer.route.path}`);
    } else if (layer.name === "router" && layer.handle.stack) {
      let newPrefix = prefix;
      if (layer.regexp) {
        const match = layer.regexp.toString().match(/^\/\^(\\[\/\w\.-]+)\/\?/);
        if (match) {
          newPrefix += match[1].replace(/\\/g, "");
        }
      }
      printRoutes(layer.handle.stack, newPrefix);
    }
  });
}

console.log("Registered Routes:");
printRoutes(app._router.stack);
process.exit(0);
