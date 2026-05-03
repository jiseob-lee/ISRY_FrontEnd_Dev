/************************************************
 * 2-ResponsiveXYLayout.js
 * Created at 2018. 12. 19. 오후 5:39:02.
 *
 * @author ryu
 ************************************************/



/*
 * Body에서 screen-change 이벤트 발생 시 호출.
 * 스크린 크기 변경 시 호출되는 이벤트.
 */
function onBodyScreenChange(/* cpr.events.CScreenChangeEvent */ e){
	var screenName = e.screen.name;
	
	var grid = app.lookup("grd1");
	
	if (screenName != "default"){
		grid.columnVisible(4, false);
	}else{
		grid.columnVisible(4, true);
	}
}

/*
 * "조회" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(e){
	var button = e.control;
	
//	app.lookup("msm1").send();
}
