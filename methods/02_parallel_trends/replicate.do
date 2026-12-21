* Run inside this folder after running run.py. All inputs are synthetic.
* Primary inference uses one pre/post change per firm.
version 16.0
clear all
set more off
import delimited using "panel.csv", varnames(1) clear
isid firm month
assert !missing(firm, treated, month, outcome)
assert inlist(treated, 0, 1)
bysort firm (month): assert _N == 6 & month == _n - 4
by firm: assert treated == treated[1]

* In this balanced, common-adoption design the fixed-effects point estimate
* equals the treated-minus-control difference in firm changes.
gen byte exposure = treated * (month >= 0)
gen byte timeid = month + 4
quietly areg outcome exposure i.timeid, absorb(firm) vce(cluster firm)
scalar panel_coef = _b[exposure]

* Keep each firm's entire time series together.
bysort firm: egen double before = mean(cond(month < 0, outcome, .))
bysort firm: egen double after = mean(cond(month >= 0, outcome, .))
bysort firm (month): gen double pre_placebo = outcome[3] - outcome[1]
gen double did = after - before
by firm: keep if _n == 1
isid firm
quietly count if treated
assert r(N) == _N / 2

* For equal group sizes, HC1 here equals the two-sample variance in Python.
foreach target in did pre_placebo {
    regress `target' treated, vce(robust)
    scalar coef_`target' = _b[treated]
    scalar se_`target' = _se[treated]
}
assert abs(panel_coef - coef_did) < 1e-8

* Read Python results only after estimation.
import delimited using "contrasts.csv", varnames(1) asdouble clear
isid contrast
assert _N == 2
assert inlist(contrast, "did", "pre_placebo")
foreach target in did pre_placebo {
    assert abs(estimate - coef_`target') < 1e-8 if contrast == "`target'"
    assert abs(se - se_`target') < 1e-8 if contrast == "`target'"
}
display as result "Replication passed for both estimates and both standard errors."

