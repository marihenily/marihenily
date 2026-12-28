"use strict";

const get = id => document.getElementById(id);
const show = (id, value) => { get(id).textContent = value; };
const percent = n => Math.round(100*n) + "%";
const price = n => {
  const rounded = Math.round((n + 1e-10)*100)/100;
  return n > 1e-9 && rounded === 0 ? "<0.01" : rounded.toFixed(2);
};

function tokens(n) {
  const amount = price(n);
  return amount + (amount === "1.00" ? " token" : " tokens");
}

// C is the expected cost of passing up a full envelope.
// D is the expected cost of choosing an empty one.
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

function plot(a, b, {gap, mean, fair}) {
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
  const peakText = "The gap is widest when both readers are "+percent(a)+" accurate. It’s then "+price(peak)+" tokens.";
  const dot = "At "+percent(b)+" accuracy for the second reader, the gap is "+price(gap)+" tokens.";
  show("peak",peakText);
  show("chartDesc",dot+" "+peakText);
  let caption = "The dot marks the second reader’s accuracy. Increasing that accuracy can raise both averages while narrowing the gap.";
  if (b === 1) {
    caption = "A perfect check is the most valuable in both versions, yet the difference between the two averages is zero.";
  } else if (gap > 1e-9 && price(mean) === price(fair)) {
    caption = "The two averages look the same after rounding. The graph uses the unrounded values, so the dot sits just above zero.";
  } else if (b === a) {
    caption = "The dot is at the peak. Try a perfect check. Both averages rise, but the gap between them vanishes.";
  }
  show("comparison",caption);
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
    note = b === 0.5
      ? "The second reader is guessing. There’s nothing to gain from asking."
      : "The second clue could change your estimate of the odds, but you’d still be just as well off following the first recommendation.";
  } else if (gap < 1e-9) {
    note = "Both averages are "+tokens(mean)+". If you’d counted on 10, though, you’d pay up to "+price(up)+" after “Take the envelope” and "+price(down)+" after “Take the 10”.";
  } else if (fair < 1e-9) {
    note = "If you’d counted on 10, a second opinion is worth "+tokens(up)+" after “Take the envelope” and nothing after “Take the 10”. With the coin toss in mind, it’s worth nothing either way.";
  } else {
    note = "After “Take the envelope”, the second opinion has value in both versions. After “Take the 10”, it’s worth something only if you’d expected the coin toss.";
  }
  show("finding",note);
  plot(a,b,{gap,mean,fair});
}

axes();
for (const id of ["first", "second"]) get(id).addEventListener("input", update);
get("match").onclick = () => { get("second").value = get("first").value; update(); };
get("perfect").onclick = () => { get("second").value = 100; update(); };
get("reset").onclick = () => { get("first").value = get("second").value = 80; update(); };
update();
