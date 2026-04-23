// waitAndPrint.js

// Function to print something after a specified time
function waitAndPrint() {
  console.log("Printing something...");
  console.log("got args:", JSON.stringify([...process.argv].slice(2)));

  // Wait for 100 seconds (100,000 milliseconds)

  let t = 0;

  setInterval(() => {
    t += 1;
    console.log(`Still Running : ${t}`);
  }, 1000);

  setTimeout(() => {
    console.log("Printed after waiting for 100 seconds.");
    process.exit(); // Exit the script
  }, 5000);
}

// Call the function to start the process
waitAndPrint();
