async function run() {
  const url = "https://freeimage.host/i/qGQHEUg";
  const response = await fetch(url);
  const text = await response.text();
  const match = text.match(/https:\/\/iili\.io\/[a-zA-Z0-9]+\.[a-z]+/);
  if (match) {
    console.log("Image URL:", match[0]);
  } else {
    console.log("No image URL found");
  }
}
run();
