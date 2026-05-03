/************************************************
 * OrganizationManage.js
 * Created at 2021. 11. 26. 오전 11:19:55.
 *
 * @author Song.Young.Il
 ************************************************/

var util = createCommonUtil();



/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    // 버튼권한 처리
   util.Auth.setBtnUseAuth(app, "btnSave");
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var dsOrganization = app.lookup("dsOrganization");
    //console.log("##########");
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grpHeader", "grpAside"]);
            var cmb1 = app.lookup("cmb1");
            cmb1.value = "";
            var cmb2 = app.lookup("cmb2");
            cmb2.value = "";
        }
    });
}


/*
 * "신규" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var dsOrganization = app.lookup("dsOrganization");
    
    var rowCount = dsOrganization.getRowCount();
    
    var grd1 = app.lookup("grdList");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    //var newRowData = {
        //"INST_CD": Number(dsOrganization.getMax("INST_CD")) + 1, 
        //"INST_NM": "", 
        //"DEL_YN": "N",
        //"UP_INST_CD" : 0
    //};

    //if (rowCount == 0) {
        //dsOrganization.addRowData(newRowData);
    //} else {
        
        //var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
        
        //for (; i < rowCount; i++) {
            //if (ds.getRow(i).getValue("menuLvl") <= menuLvl) {
                //break;
            //}
        //}
        
        //alert("i : " + i);
        
        //dsOrganization.insertRowData(i, i < rowCount ? false : true, newRowData);
        //dsOrganization.insertRowData(rowIndex, true, newRowData);
    //}
    
    //setListOrder();
    
    util.Submit.send(app, "subMaxInstCd", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMaxInstCd = app.lookup("dmMaxInstCd");
            var orgCode = dmMaxInstCd.getValue("MAX_INST_CD");
            
            util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationDetailManage1_2", "기관 상세 정보 설정", 940, 760, function(e) {
                
                //app.setHostProperty("returnValue", "");
                //app.close();
                
                var dialog = e.control;
                //alert("1");
                util.Submit.send(app, "subOrganization", function(){});

    
                //var newRowData = {
                    //"INST_CD": Number(dsOrganization.getMax("INST_CD")) + 1, 
                    //"INST_NM": "", 
                    //"DEL_YN": "N",
                    //"UP_INST_CD" : 0
                //};
            
                //if (rowCount == 0) {
                    //dsOrganization.addRowData(newRowData);
                //} else {
                    
                    //var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
                    
                    //for (; i < rowCount; i++) {
                        //if (ds.getRow(i).getValue("menuLvl") <= menuLvl) {
                            //break;
                        //}
                    //}
                    
                    //alert("i : " + i);
                    
                    //dsOrganization.insertRowData(i, i < rowCount ? false : true, newRowData);
                    //dsOrganization.insertRowData(rowIndex, true, newRowData);
                //}
                
                setListOrder();
                
                
                
            }, {"orgCode" : orgCode});
        }
    });
    
}

function setListOrder() {
    var dsOrganization = app.lookup("dsOrganization");
    var rowCount = dsOrganization.getRowCount();
    for (var i=0; i < rowCount; i++) {
        dsOrganization.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    dsOrganization.commit();
}



/*
 * "저장" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn10 = e.control;
    
    util.Submit.send(app, "subSaveOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 
				//util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subOrganization", function(){});
			 });
        }
    });
    
}


/*
 * "삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    var dsOrganization = app.lookup("dsOrganization");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    dsOrganization.deleteRow(rowIndex);
    dsOrganization.commit();
    
    setListOrder();
}



/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
     //var cmb1 = app.lookup("cmb1");  // 기관 유형
    //var cmb2 = app.lookup("cmb2");  // 단위 시스템
    //var filterStr = "";
    //if (cmb1.value != null && cmb1.value != "" && cmb2.value != null && cmb2.value != "") {
        //filterStr = "ORG_TYPE_CODE == " + cmb1.value + " and " + "UNIT_CODE *= '," + cmb2.value + ",'";
    //} else if (cmb1.value != null && cmb1.value != "" && (cmb2.value == null || cmb2.value == "")) {
        //filterStr = "ORG_TYPE_CODE == " + cmb1.value;
    //} else if ((cmb1.value == null || cmb1.value == "") && cmb2.value != null && cmb2.value != "") {
        //filterStr = "UNIT_CODE *= '," + cmb2.value + ",'";
    //}
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.setFilter(filterStr);
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grpHeader", "grpAside"]);
            //var cmb1 = app.lookup("cmb1");
            //cmb1.value = "";
            //var cmb2 = app.lookup("cmb2");
            //cmb2.value = "";
        }
    });
}


/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
      util.Submit.send(app, "subSaveOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 
				//util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subOrganization", function(pbSuccess2) {
					if (pbSuccess2) {
						util.Msg.notify(app, "INF-M005");
					}
				});
			 });
        }
    });
}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    
    var cmb1 = app.lookup("cmb1");
    cmb1.value = "";
    
    var cmb2 = app.lookup("cmb2");
    cmb2.value = "";
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
}
