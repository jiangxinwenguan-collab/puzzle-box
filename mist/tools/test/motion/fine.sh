# 細分行合併：fine.sh <repo> <base> <theirs> 檔案…（在工作樹裡，ours=目前檔案）
b=$1;t=$2;shift 2;for f in "$@";do for r in b t;do git show ${!r}:$f 2>/dev/null|sed 's/;/;\n\x01/g'>/tmp/mist/m_$r;done;sed 's/;/;\n\x01/g' $f>/tmp/mist/m_o;git merge-file /tmp/mist/m_o /tmp/mist/m_b /tmp/mist/m_t;echo $f conflicts $?;perl -0pe 's/;\n\x01/;/g' /tmp/mist/m_o>$f;done
