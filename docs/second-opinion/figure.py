"""Build the figure in the note. This is the only file that needs Matplotlib."""

from pathlib import Path
from matplotlib import pyplot as plt
from matplotlib.ticker import PercentFormatter

from model import value

WINE, GREEN, INK, SOFT = "#85243f", "#096454", "#262323", "#595a58"


def main():
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11,
                         "axes.spines.top": False, "axes.spines.right": False,
                         "axes.spines.left": False, "axes.edgecolor": SOFT,
                         "text.color": INK, "axes.titlecolor": INK,
                         "xtick.color": SOFT, "ytick.color": SOFT})
    fig, (left, right) = plt.subplots(1, 2, figsize=(10.8, 3.65))
    fig.subplots_adjust(left=.05, right=.985, bottom=.22, top=.82, wspace=.23)
    b = sorted([i/100 for i in range(50,101)] + [12/17, 20/23])
    yes = [value(.8, x) for x in b]
    no = [value(.2, x) for x in b]
    gap = [(v+w)/2-value(.8, x, 0) for x,v,w in zip(b,yes,no)]
    for ax in (left, right):
        ax.set_xlim(.5, 1)
        ax.xaxis.set_major_formatter(PercentFormatter(1, decimals=0))
        ax.tick_params(length=0, pad=6)
        ax.grid(axis="y", color="#e3dfdb", linewidth=.8)
        ax.set_axisbelow(True)
        ax.set_xlabel("Second reader’s accuracy", labelpad=9)
        ax.axvline(.8, color="#8f827b", linewidth=1.1, linestyle=(0,(3,3)))
    left.set_title("Value after each recommendation", loc="left", weight="bold", pad=12)
    left.set_ylim(-.024, 2.71)
    left.set_yticks([0,.5,1,1.5,2,2.5])
    left.plot(b, yes, color=WINE, linewidth=2.8)
    left.plot(b, no, color=GREEN, linewidth=2.8, linestyle=(0,(4,2)))
    left.scatter([.8,.8],[.8,0], c=[WINE,GREEN], s=40,zorder=4,clip_on=False)
    left.text(.515,2.05,"“Take the envelope”", color=WINE, weight="bold")
    left.text(.515,1.63,"“Take the 10”", color=GREEN, weight="bold")
    left.text(.778,.82,"0.80", ha="right", color=WINE)
    right.set_title("Difference between the two plans", loc="left", weight="bold", pad=12)
    right.set_ylim(-.004,.503)
    right.set_yticks([0,.1,.2,.3,.4,.5])
    right.fill_between(b,0,gap,color="#f7e9eb")
    right.plot(b,gap,color=WINE,linewidth=2.8)
    right.scatter([.8],[.4], color=WINE,s=40,zorder=4)
    right.text(.82,.405,"0.40",va="center", color=WINE, weight="bold")
    right.text(.51,.265,"Certain 10\nminus fair draw",va="top", fontsize=10, color=SOFT)
    fig.savefig(Path(__file__).with_name("second-reader.png"), dpi=190, facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    main()
