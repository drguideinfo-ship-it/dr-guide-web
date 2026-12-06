/* speed: cache the dropdown lists for 30 seconds; refresh after any save */
const _ll=loadLists;let LLT=0;
loadLists=async function(){if(LS&&LS.c&&Date.now()-LLT<30000)return;await _ll();LLT=Date.now()};
const _sf=subForm;subForm=async function(){await _sf();LLT=0};
const _wz=wizSave;wizSave=async function(){await _wz();LLT=0};
