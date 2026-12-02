//snail variable
let snail = {
    x: 500,
    y: 500,
    speed: 2,
    size: 40,
    angle: 0
};
//points array
let points=[];
//numbers of particles
const num=15;
//starting radius of particles
const startRad=30;
//particle movement 
const speed=0.3;
//variables finished burst
let done=false;
// fungus array
let fungus = [];
// number of fungus organisms
const numFungus = 20;
//burst sound variable
let burstSound; 
//ambient sound variable
let ambientSound;
//uploads the sound files
function preload()  {
    burstSound=loadSound('assets/sounds/girtty-explosion_155bpm.wav');
    ambientSound=loadSound('assets/sounds/rumor-sound-slime-noise_113bpm.wav');

}
//setup function
function setup() {
createCanvas(1000, 1000);
background(random(255),random(255),random(255));
createBurst();

//call ambient sound to loop
ambientSound.setVolume(0.2);
ambientSound.loop();

// create fungus in random positions
for (let i = 0; i < numFungus; i++) {
    fungus.push(new Fungus(
        random(width),
        random(height)
    ));
}
}


//function draw
function draw() {
     // Slowly erase previous frames (transparent gray layer) 
    background(random(255), 2);

     // fungus grows in background
    fungus.forEach(f => {
        f.grow();
        f.draw();
    });

  //active burst check  
if(!done){
  //animation array calculation
points.forEach(point=>{
    point.update();
    point.draw();
     });
    if (points.every(point => point.rad <= 0)) {
  done = true;
}
    }

//call snail functions
moveSnail();
drawSnail();


 }

//draw snail function
 function drawSnail() {
    push();
    translate(snail.x, snail.y);
    noStroke();
//snail blinking effect
if (frameCount % 20 < 10) {
    fill(255); // White
} else {
    fill(0);   // Black
}
    //snail body
     ellipse(15, 15, 15, 15);
pop();
}
//snail movement function
function moveSnail() {
    //snail avoidance variables
    let avoidX = 0;
    let avoidY = 0;

    // Check every particle in relation with point array
    points.forEach(point => {
        //if particles still active
        if (point.rad > 0) {
            //distance between snail and particle calculator
            let d = dist(snail.x, snail.y, point.x, point.y);

            // Detecting nearby particles(less than 150 pixels away) 
            if (d < 150) {

                // detector for snail if roots are near 
                avoidX += snail.x - point.x;
                avoidY += snail.y - point.y;
            }
        }
    });

    // escaping snail movement if particles are nearby(snails turns the opposite way)
    if (avoidX !== 0 || avoidY !== 0) {

        snail.angle = atan2(avoidY, avoidX);

    } else {

        // neutral random movement if no particles are nearby
        snail.angle += random(-0.05, 0.05);
    }

    // Move snail
    snail.x += cos(snail.angle) * snail.speed;
    snail.y += sin(snail.angle) * snail.speed;

    // limit to snail movement to stay within canvas boundaries
    snail.x = constrain(snail.x, 20, width - 20);
    snail.y = constrain(snail.y, 20, height - 20);
}
//action when mouse is released to create a burst of particles and plays sound effect
 function mouseReleased(){
    //burst
createBurst();
    //sound effect
burstSound.play();
    //sound effect volume
burstSound.setVolume(0.3);
}
//function to create a burst of particles
function createBurst(){
    //reset variables for new burst
    done=false;
    //resets the array of points for new burst
points=[];
    //repeats particle creation for the number of particles specified
for(let i=0;i<num;i++){
    //adding new particles to array(with random direction and starting radius)
points.push(new Point(mouseX, mouseY, random(TAU), startRad));

}
}
//particle class for the burst of particles
class Point{
    //particles properties 
constructor(x,y,ang,rad){
    this.x = x;
    this.y = y;
    this.ang = ang;
    this.rad = rad;
    //particles start visible 
    this.alpha = 255;
} 
//particles updating ech frame  
update(){
    this.rad-=0.5;
    this.ang+=random(-PI/6,PI/6);

    this.x+=cos(this.ang)*this.rad*speed;
    this.y+=sin(this.ang)*this.rad*speed;
     //particles fade out
    this.alpha = max(0, this.alpha - 1);
}
//appearance of particles on canvas
draw(){
    //generates random colors for the particles
    const startColor=color(random(255),random(255),random(255));
    //blends the start and end colors of the particles to create a gradient effect
    const endColor=color(random(255),random(255),random(255));
    //Convert radius from value 0 and 1
    const col=lerpColor(startColor,endColor,map(this.rad,startRad,0,0,1));
    //particles color
    col.setAlpha(this.alpha);
    fill(col); 
    noStroke();
    //draw the circles
    circle(this.x,this.y,this.rad*2);
}
}
class Fungus {

    constructor(x, y) {
        this.x = x;
        this.y = y;

        // starting branches
        this.branches = [];

        // create 3 starting directions
        for (let i = 0; i < 3; i++) {
            this.branches.push({
                x: x,
                y: y,
                angle: random(TAU),
                oldX: x,
                oldY: y
            });
        }

        // fungus color
        this.fungusColor = color(
            random(255),
            random(255),
            random(255)
        );

        this.maxBranches = 30;
    }

    // grow fungus continuously
    grow() {

        let total = this.branches.length;

        for (let i = 0; i < total; i++) {

            let branch = this.branches[i];

            // change direction slightly
            branch.angle += random(-0.15, 0.15);

            // remember old position
            let oldX = branch.x;
            let oldY = branch.y;

            // move branch slowly
            branch.x += cos(branch.angle) * 0.5;
            branch.y += sin(branch.angle) * 0.5;

            // keep inside canvas
            branch.x = constrain(branch.x, 0, width);
            branch.y = constrain(branch.y, 0, height);

            // create new branches occasionally
            if (
                random() < 0.003 &&
                this.branches.length < this.maxBranches
            ) {

                this.branches.push({
                    x: branch.x,
                    y: branch.y,
                    angle: branch.angle + random(-1, 1),
                    oldX: branch.x,
                    oldY: branch.y
                });
            }

            // save previous position
            branch.oldX = oldX;
            branch.oldY = oldY;
        }
    }

    // draw fungus branches on canvas
    draw() {

        push();

        stroke(this.fungusColor);
        strokeWeight(2);
        noFill();

        this.branches.forEach(branch => {

            line(
                branch.oldX,
                branch.oldY,
                branch.x,
                branch.y
            );

        });

        pop();
    }
}

 
