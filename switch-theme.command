#!/bin/zsh
cd "${0:A:h}" || exit 1
node scripts/switch-theme.mjs
result=$?
if (( result != 0 )); then
  echo
  read "?Switch failed. Press Enter to close this window."
fi
exit $result

