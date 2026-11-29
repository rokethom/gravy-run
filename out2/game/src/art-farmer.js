// art-farmer.js — the man with the pitchfork: straw hat, red shirt, overalls and boots, drawn from
// shapes and animated by a run cycle. His glare follows the turkey, and his hat flies off when it
// gets away.

export function drawFarmer(g, x, y, state) {
  const { runPhase = 0, lunging = false, reaching = false, angry = 0.4 } = state;

  g.save();
  g.translate(x, y);

  // Shadow and the dust he kicks up.
  g.fillStyle = 'rgba(30, 18, 8, 0.28)';
  g.beginPath();
  g.ellipse(0, 2, 40, 9, 0, 0, Math.PI * 2);
  g.fill();

  const step = Math.sin(runPhase);
  const bob = Math.abs(Math.cos(runPhase)) * 5;
  const lean = lunging ? 0.22 : 0.06;

  g.save();
  g.rotate(lean);

  // Legs: blue overalls over heavy boots.
  g.strokeStyle = '#2f4869';
  g.lineWidth = 17;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-4, -60 + bob);
  g.lineTo(-4 + step * 20, -22 + bob);
  g.stroke();
  g.beginPath();
  g.moveTo(10, -60 + bob);
  g.lineTo(10 - step * 20, -22 + bob);
  g.stroke();

  g.fillStyle = '#2a2018';
  g.beginPath();
  g.ellipse(-4 + step * 20, -16 + bob, 15, 8, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(10 - step * 20, -16 + bob, 15, 8, 0, 0, Math.PI * 2);
  g.fill();

  // Torso.
  g.fillStyle = '#b8452f';
  g.beginPath();
  g.roundRect(-22, -132 + bob, 48, 62, 12);
  g.fill();

  // Overalls bib and straps.
  g.fillStyle = '#39557a';
  g.beginPath();
  g.roundRect(-16, -110 + bob, 36, 44, 8);
  g.fill();
  g.strokeStyle = '#39557a';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(-14, -128 + bob);
  g.lineTo(-4, -104 + bob);
  g.moveTo(20, -128 + bob);
  g.lineTo(10, -104 + bob);
  g.stroke();

  // Arms: one swings, one holds the pitchfork out toward the bird.
  g.strokeStyle = '#c98a63';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(-18, -120 + bob);
  g.lineTo(-30 - step * 8, -88 + bob);
  g.stroke();

  const reachAngle = reaching ? -0.45 : 0.12;
  g.save();
  g.translate(20, -122 + bob);
  g.rotate(reachAngle);
  g.strokeStyle = '#c98a63';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(30, 14);
  g.stroke();

  // The pitchfork.
  g.save();
  g.translate(30, 14);
  g.rotate(0.55);
  g.strokeStyle = '#8a5a2b';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-40, 0);
  g.lineTo(46, 0);
  g.stroke();
  g.strokeStyle = '#b9c3cb';
  g.lineWidth = 5;
  for (const offset of [-14, 0, 14]) {
    g.beginPath();
    g.moveTo(46, 0);
    g.lineTo(64, offset * 0.7);
    g.stroke();
  }
  g.strokeStyle = '#9aa5ad';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(46, -14);
  g.lineTo(46, 14);
  g.stroke();
  g.restore();

  g.restore();

  // Head.
  const headY = -152 + bob;
  g.fillStyle = '#d99b72';
  g.beginPath();
  g.arc(4, headY, 21, 0, Math.PI * 2);
  g.fill();

  // Beard stubble.
  g.fillStyle = 'rgba(90, 60, 40, 0.35)';
  g.beginPath();
  g.ellipse(4, headY + 12, 17, 9, 0, 0, Math.PI * 2);
  g.fill();

  // Angry brows and eyes.
  g.strokeStyle = '#33241a';
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(-6, headY - 8 + angry * 2);
  g.lineTo(2, headY - 3);
  g.moveTo(16, headY - 6);
  g.lineTo(9, headY - 3);
  g.stroke();
  g.fillStyle = '#241a12';
  g.beginPath();
  g.arc(0, headY + 1, 3, 0, Math.PI * 2);
  g.arc(13, headY + 1, 3, 0, Math.PI * 2);
  g.fill();

  // Mouth, open in a shout when he lunges.
  g.strokeStyle = '#5d2b20';
  g.lineWidth = 3;
  g.beginPath();
  if (lunging) {
    g.ellipse(6, headY + 13, 6, 5, 0, 0, Math.PI * 2);
  } else {
    g.moveTo(-1, headY + 13);
    g.quadraticCurveTo(6, headY + 15, 13, headY + 12);
  }
  g.stroke();

  // Straw hat.
  g.fillStyle = '#d9b25a';
  g.beginPath();
  g.ellipse(4, headY - 16, 34, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8c874';
  g.beginPath();
  g.roundRect(-14, headY - 34, 36, 20, 6);
  g.fill();
  g.fillStyle = '#8f5a2b';
  g.fillRect(-14, headY - 20, 36, 5);

  g.restore();
  g.restore();
}

// A shout bubble that pops over the farmer when he spots the turkey.
export function drawShout(g, x, y, text, age) {
  const pop = Math.min(1, age * 4);
  g.save();
  g.translate(x, y);
  g.scale(pop, pop);
  g.fillStyle = 'rgba(255, 250, 235, 0.95)';
  g.strokeStyle = '#8f3520';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(-78, -40, 156, 46, 14);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-16, 4);
  g.lineTo(-4, 22);
  g.lineTo(6, 4);
  g.fillStyle = 'rgba(255, 250, 235, 0.95)';
  g.fill();
  g.fillStyle = '#8f3520';
  g.font = 'bold 22px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(text, 0, -9);
  g.restore();
}
