"use strict";

const get = id => document.getElementById(id);
const show = (id, value) => { get(id).textContent = value; };
const percent = n => Math.round(100*n) + "%";
const price = n => {
  const rounded = Math.round((n + 1e-10)*100)/100;
  return n > 1e-9 && rounded === 0 ? "<0.01" : rounded.toFixed(2);
};

// The regret of missing 20 is p times the gain. The regret of missing 10
// when the envelope is empty is (1-p) times the loss.
function value(p, b, gain, loss) {
  const C = p*gain, D = (1-p)*loss;
  return Math.max(0, Math.min(C,D) - (1-b)*(C+D));
}

function outcomes(a, b) {
  const up = value(a, b, 7.5, 12.5);
  const down = value(1-a, b, 7.5, 12.5);
  const fair = value(a, b, 10, 10);
  const mean = (up+down)/2;
  return { up, down, fair, mean, gap: Math.max(0, mean-fair) };
}

const x = b => 34 + (b-0.5)*610;
const y = difference => 155 - 200*difference;
const point = (b, difference) => x(b) + "," + y(difference);

function axes() {
  const axis = get("axes");
  for (const n of [0, 0.2, 0.4, 0.6]) {
    axis.insertAdjacentHTML("beforeend",
      '<line x1="34" x2="339" y1="'+y(n)+'" y2="'+y(n)+'" stroke="#ded7ce"/>'+
      '<text x="24" y="'+(y(n)+4)+'" text-anchor="end">'+n.toFixed(1)+'</text>');
  }
  for (let i=50; i<=100; i+=10) {
    axis.insertAdjacentHTML("beforeend",
      '<text x="'+x(i/100)+'" y="176" text-anchor="middle">'+i+'%</text>');
  }
}

function plot(a, b, gap) {
  // At both ends of this interval one of the two prices just becomes positive.
  const lo = a*0.75/(1-0.25*(2*a-1));
  const hi = a*1.25/(1+0.25*(2*a-1));
  const peak = outcomes(a,a).gap;
  const line = "M" + [point(0.5,0), point(lo,0), point(a,peak),
    point(hi,0), point(1,0)].join(" L");
  get("curve").setAttribute("d", line);
  get("fill").setAttribute("d", line+" Z");
  for (const attr of ["x1", "x2"]) get("guide").setAttribute(attr, x(b));
  get("point").setAttribute("cx", x(b));
  get("point").setAttribute("cy", y(gap));
  const label = get("price");
  const left = b > 0.92 || (b < a && b > 0.58);
  label.setAttribute("x", x(b) + (left ? -9 : 9));
  label.setAttribute("y", 14);
  label.setAttribute("text-anchor", left ? "end" : "start");
  show("price",price(gap));
  const peakText = "The gap peaks at "+price(peak)+" tokens when both readers are "+percent(a)+" accurate.";
  show("peak",peakText);
  show("chartDesc","At "+percent(b)+" accuracy for the second reader the gap is "+price(gap)+" tokens. "+peakText);
}

function update() {
  const a = get("first").valueAsNumber/100, b = get("second").valueAsNumber/100;
  show("a",percent(a));
  show("b",percent(b));
  get("first").setAttribute("aria-valuetext",percent(a));
  get("second").setAttribute("aria-valuetext",percent(b));
  const {up, down, fair, mean, gap} = outcomes(a,b);
  for (const [id,n] of Object.entries({up, down, upFair:fair, downFair:fair, sureMean:mean, fairMean:fair})) {
    show(id,price(n));
  }
  let note;
  if (up < 1e-9) {
    note = "The second clue could change your odds, but you’d have no reason to switch. Neither group would pay for it.";
    if (b === 0.5) note = "The second reader is guessing. Neither group would pay for that.";
  } else if (b === 1) {
    note = "The averages are equal. Yet if you expected a sure 10, checking is worth "+price(up)+" after “Take the envelope” and "+price(down)+" after “Take the 10”.";
  } else if (gap < 1e-9) {
    note = "Both groups would pay the same amount on average. Only the group expecting a sure 10 would pay different amounts after the two recommendations.";
  } else if (fair < 1e-9) {
    note = "Only someone expecting a sure 10 who heard “Take the envelope” would pay for another opinion. The most they’d pay is "+price(up)+" tokens.";
  } else {
    note = "Both groups would pay after “Take the envelope”. After “Take the 10”, only someone expecting the coin toss would pay.";
  }
  show("finding",note);
  plot(a,b,gap);
}

axes();
for (const id of ["first", "second"]) get(id).addEventListener("input", update);
get("match").onclick = () => { get("second").value = get("first").value; update(); };
get("perfect").onclick = () => { get("second").value = 100; update(); };
get("reset").onclick = () => { get("first").value = get("second").value = 80; update(); };
update();
