// p5 calls setup once when the page loads.
function setup() {
  const canvas = createCanvas(600, 500);
  canvas.parent("garden");
  describe("A green stem with two oval leaves and a dusty pink flower on warm paper.");
  noLoop(); // This first drawing is still; it needs no animation yet.
}

function draw() {
  background("#f5f0e5");

  // Coordinates start at the top-left: x grows right, y grows down.
  // A line takes its start (x, y) and end (x, y).
  stroke("#476b50");
  strokeWeight(3);
  line(300, 420, 300, 160);

  // Ellipses take a center (x, y), width and height.
  fill("#809b72");
  ellipse(255, 310, 90, 35);
  ellipse(345, 250, 90, 35);

  // Leaf veins are drawn after the leaves, so they appear on top.
  strokeWeight(1);
  line(215, 310, 295, 310);
  line(305, 250, 385, 250);

  // A simple flower built from overlapping circles.
  noStroke();
  fill("#c58e96");
  circle(280, 150, 40);
  circle(320, 150, 40);
  circle(300, 130, 40);
  circle(300, 170, 40);
  fill("#c49b50");
  circle(300, 150, 24);
}
