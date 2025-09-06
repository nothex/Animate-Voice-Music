function main() {
    const canvas = document.getElementById('myCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

   
    

    class Bar {
        constructor(x, y, width, height, color,index) {
            this.x = x;
            this.y = y;
            this.width = width;
            this.height = height;
            this.color = color;
            this.index = index; // Store the index for potential future use
        }

        update(micInput) {
            const sound=micInput*1200;
            if(sound>this.height){
                this.height=sound;
            }
            else{
                this.height-=this.height*0.03; //as you decrease height more and more , animation feels slower
            }
        }
        draw(context,volume) {
            context.strokeStyle = this.color;
            context.save();
            
            context.translate(0,0);
            context.rotate(this.index*0.03); // Flip the y-axis for correct orientation
            context.scale(1+volume*0.2,1+volume*0.2)

            context.beginPath();
            context.moveTo(this.x,this.y); //starting point
            context.lineTo(this.y, this.height); //height is dynamic , changing any value here results in unique patterns line wise
            //context.bezierCurveTo(100,100,this.height,this.height,this.x,this.y*2);
            context.stroke();
            
            context.rotate(this.index*0.02);
            context.strokeRect(this.y + this.index*1.5,this.height,this.height/2,this.height);// adding rectangles to pattern
            

            context.beginPath();
            //context.arc(this.x + this.index*2.5,this.y,this.height*0.5,0,Math.PI*2); //circle patterns
            context.stroke();
            context.restore();
        }
    }
    
    const fftSize=1024;  //changing this will add more or less bars accordingly ,will effect perfomance


    const microphone = new Microphone(fftSize,'myFileInput', 'myAudioPlayer');
    let bars = [];
    let barWidth = canvas.width / (fftSize*0.5);
    function createBars() {
        for (let i = 0; i < fftSize*0.5; i++) {
            let color = 'hsl(' + i * 2 + ',100%,50%)'
            bars.push(new Bar(i,i*1.5, 5, 20, color ,i));//likewise first two changes here result in new patterns too
        }
    }
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        createBars();
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    
    let angle=0;
    function animate() {
        if (microphone.initialized) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            //generates audio samples from mic
            const samples = microphone.getSamples();
            //animate bars based on mic input
            const volume =microphone.getVolume();

            angle-=0.0001+(volume*0.05);
            ctx.save();
            ctx.translate(canvas.width/2, canvas.height/2);
            ctx.rotate(angle);
            bars.forEach(function (bar,i) {
                bar.update(samples[i]); // Scale the mic input to fit the canvas height
                bar.draw(ctx,volume);
            });
            ctx.restore();
        }

        requestAnimationFrame(animate);
    }
    animate();
}


