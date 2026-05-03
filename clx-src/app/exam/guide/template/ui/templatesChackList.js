/*
 * "초기화" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.lookup("grp1").getChildren().forEach(function(each){
    	if(each instanceof cpr.controls.CheckBox){
    	    each.value = "";
    	}
    });
}
