export PYTHONUTF8=1
v/Scripts/python.exe src/bake.py $1 ${2:-512} $3 2>&1 | grep -E "^\[|Trace|Error|line |!!" | grep -v "層 \[\|HIPEW\|bpy"; v/Scripts/python.exe src/post.py $1
