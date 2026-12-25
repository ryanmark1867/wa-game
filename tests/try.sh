# tag json : renders speech and singing, prints recognition scores
node tests/v2.js wav/$1-sp sp "$2"; node tests/v2.js wav/$1-sg sg "$2"
for d in sp sg; do powershell -NoProfile -File tests/rec1.ps1 wav/$1-$d "$1 $d $2"; done
