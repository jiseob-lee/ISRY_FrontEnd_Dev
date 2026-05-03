/************************************************
 * T12930.js
 * Created at 2022. 5. 11. 오후 2:02:45.
 *
 * @author LHS_0212
 ************************************************/

/**
 * 
 * @param {cpr.controls.Grid} oriGrid 복사될 원본 그리드
 * @param {String} copyGridId 복사 결과물로 생성될 그리드의 ID
 * @param {Object} constraint 복사 결과물로 생성될 그리드의 크기 및 위치 값
 * @return {cpr.controls.Grid} 복사 결과물 그리드
 */
function gridCopy(oriGrid, copyGridId, constraint){
	var oriGrid = oriGrid;
	var initConfig = oriGrid.getInitConfig();
	var columnLayout = oriGrid.getColumnLayout();
	
	initConfig.dataSet = app.lookup("ds2");
	
	var copyGrid = new cpr.controls.Grid(copyGridId);
	copyGrid.init(initConfig);
	copyGrid.setColumnLayout(columnLayout);
	
	app.getContainer().floatControl(copyGrid, constraint);
	
	return copyGrid;
}



/*
 * "그리드 복제" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(e){
	var button = e.control;
	
	var grd1 = app.lookup("grd1");
	
	var newGrd = gridCopy(grd1, "copyGrid1", {
		"width" : "400px",
		"height" : "200px",
		"left" : "20px",
		"top" : "230px"
	});
	
	newGrd.addEventListener("selection-change", function(e){
		console.log("rowIndex: " + e.newSelection[0]);
	});
}
