/************************************************
 * MenuView.js
 * Created at 2021. 11. 3. 오전 9:29:09.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	util.Submit.send(app, "subMenu", function(){});
	//app.lookup("subMenu").send();
	
	var cmb2 = app.lookup("cmb2");
	cmb2.value = 0;
	
	//app.lookup("sub2").send().then(function(input){
		//var tre1 = app.lookup("tre1");
		//tre1.expandAllItems();
	//});
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.ComboBox
	 */
	var cmb2 = e.control;
	
	var grd2 = app.lookup("grdList");
	
	if (cmb2.value == 0) {
		grd2.clearFilter();
	} else {
		grd2.filter("TOP_MENU_ID == '" + cmb2.value + "' or MENU_NO == '" + cmb2.value + "'");
	}
}
