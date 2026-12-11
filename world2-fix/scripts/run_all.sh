set -e
R=/c/Users/anshv/MR_Chikoo
for n in 1 2 3 4; do cp $R/world2-audit/unit$n.json $R/world2-fix/unit$n.json; python -I fix_unit$n.py; done
python -I fix_balance.py
python -I validate2.py
