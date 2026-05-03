/************************************************
 * T19651.js
 * Created at 2023. 10. 19. 오전 10:04:12.
 *
 * @author LHS_0212
 ************************************************/

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
	
	var ds1 = app.lookup("ds1");
	
	var arr = ds1.getUnfilteredDistinctValues("column5");
	console.log("arr", arr);
	//ds1.setValue(0, "column5", " \ncolumn51\n ");
	//ds1.setValue(1, "column5", " \ncolumn51\n ");
	
	app.lookup("grd1").redraw();
}
