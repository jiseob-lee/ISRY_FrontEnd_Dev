/************************************************
 * RightsManage.js
 * Created at 2021. 10. 28. 오전 9:04:10.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	var cmb1 = app.lookup("cmb1");
	var ds2 = app.lookup("ds2");
	util.Submit.send(app, "sub1", function(){
	//app.lookup("sub1").send().then(function(e) {
		cmb1.setItemSet(ds2, {label: "endPointsGroup", value: "endPointsGroup"});
	});
	
	
	var dataset = app.lookup("ds6");
	
	// 기관 구분 콤보
	var cmb2 = app.lookup("cmb2");
	cmb2.setItemSet(dataset, {label: "label", value: "value"});
	cmb2.setFilter("parent == 'root'");
	
	// 업무 구분 콤보
	var cmb5 = app.lookup("cmb5");
	cmb5.setItemSet(dataset, {label: "label", value: "value"});
	cmb5.setFilter("parent == '1'");
	
	// 권한 설정 범위 콤보
	var cmb3 = app.lookup("cmb3");
	cmb3.setItemSet(dataset, {label: "label", value: "value"});
	cmb3.setFilter("parent == '1'");
	
	/*	
	// 권한 그룹 세팅
	var cmb2 = app.lookup("cmb2");
	var ds3 = app.lookup("ds3");
	cmb2.setItemSet(ds3, {label: "authGroup", value: "authGroupId"});
	
	// 해당 업무 세팅
	var cmb3 = app.lookup("cmb3");
	var ds4 = app.lookup("ds4");
	cmb3.setItemSet(ds4, {label: "workName", value: "workId"});
	*/
	
	// 권한 유무 세팅
	var cmb4 = app.lookup("cmb4");
	var ds5 = app.lookup("ds5");
	cmb4.setItemSet(ds5, {label: "name", value: "value"});
	
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb1 = e.control;
	
	var cmb1 = app.lookup("cmb1");
	
	var grd1 = app.lookup("grd1");
	
	/* 필터하기 */
	grd1.filter("endPoint ^= '/" + cmb1.value + "'");
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	//var cmb2 = e.control;
	var cmb2 = app.lookup("cmb2");
	
	// 업무 구분 콤보
	var cmb5 = app.lookup("cmb5");
	//cmb3.setItemSet(dataset, {label: "name", value: "value"});
	cmb5.clearFilter();
	cmb5.clearSelection();
	cmb5.setFilter("parent == '" + cmb2.value + "'");
	
	// 권한 설정 범위 콤보
	var cmb3 = app.lookup("cmb3");
	cmb3.clearFilter();
	cmb3.clearSelection();
	cmb3.setFilter("parent == '1'");	
	
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	//var cmb5 = e.control;

	var cmb5 = app.lookup("cmb5");
	
	// 권한 설정 범위 콤보
	var cmb3 = app.lookup("cmb3");
	cmb3.clearFilter();
	cmb3.clearSelection();
	cmb3.setFilter("parent == '" + cmb5.value + "'");	
	
}


/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn1 = e.control;

	var ipb1 = app.lookup("ipb1");
	var cmb4 = app.lookup("cmb4");
		
	var ds1 = app.lookup("ds1");
	var findRow = ds1.findFirstRow("endPoint == '" + ipb1.value + "'");
	if (cmb4.value == "Y") {
		ds1.setValue(findRow.getIndex(), "rights", "Y");
	} else {
		ds1.setValue(findRow.getIndex(), "rights", "N");
	}
	
}
