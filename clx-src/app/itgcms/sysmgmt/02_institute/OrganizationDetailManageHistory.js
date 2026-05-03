/************************************************
 * @파일명 : OrganizationDetailManageHistory.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2023. 4. 25. 오후 5:36:20
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    var initValue = app.getHostProperty("initValue");
    var dmOrgCode = app.lookup("dmOrgCode");
    //alert(initValue.INST_NO);
    //var paraCnValue = app.getAppProperty("PARA_CN");
    //if(ValueUtil.isNull(paraCnValue)){
        dmOrgCode.setValue("orgCode", initValue.INST_NO);    
        dmOrgCode.setValue("MDFCN_DT", initValue.MDFCN_DT);    
//    } else {
//        dmOrgCode.setValue("orgCode", paraCnValue);    
//    }
    
    util.Submit.send(app, "subOrganizationDetailHistory", function(pbSuccess) {
        var dmOrgDetail = app.lookup("dmOrgDetail");
        
        var comboBox_1 = app.lookup("cmb6");
            
        var dsAddrArea = app.lookup("dsAddrArea");
        var arr = dsAddrArea.getRowDataRanged();
        for (var i = 0; i < arr.length; i++) {
            comboBox_1.addItem(new cpr.controls.Item(
                (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
            ));
        }
        
        if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
            comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
        }
        
        var unitCode = dmOrgDetail.getValue("UNT_TASKWK_SE_CD");
        
        //if (unitCode != null && (unitCode == "U04" || unitCode == "U05" || unitCode == "U06")) {
        //util.Tab.setVisibleTabItem(app, "tab1", 2, true); // 2:행정정보시스템
        //}
        
        if (unitCode != null && unitCode == "U09") {
            util.Tab.setVisibleTabItem(app, "tab1", 3, true); // 3:이주배경청소년지원재단
        }
        
        // 시도/시군구 값 세팅
        var cmb3 = app.lookup("cmb3"); // 기관 유형 콤보
        var cmb7 = app.lookup("cmb7"); // 시도 콤보
        var cmb8 = app.lookup("cmb8"); // 시군구 콤보
        
        // 센터현황작성여부 enable 셋팅
        if (cmb3.value == "5" || cmb3.value == "8") {
            if (unitCode == "U02" || unitCode == "U03" || unitCode == "U04" || unitCode == "U05" || unitCode == "U06") {
                util.Control.setEnable(app, true, "rdb28");
                //onRdb28SelectionChange();
            }
        }
        
        // 시도, 시군구 콤보박스 초기값 세팅
        if (ValueUtil.isNull(cmb7.value))
            cmb7.selectItem(0);
        if (ValueUtil.isNull(cmb8.value))
            cmb8.selectItem(0);
            
        
        app.lookup("grpData").redraw();
    });
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb28SelectionChange(e) {
    
    var rdb28 = app.lookup("rdb28");
    var val = app.lookup("cmb13").value;
    var oInstType = app.lookup("cmb3").value;
    var a = app.lookup("tab1").getTabItems();
    for (var i = 1; i < a.length; i++) {
        a[i].visible = false;
    }
    if (rdb28.value == "N") {
        util.Tab.setVisibleTabItem(app, "tab1", 4, false);
        util.Tab.setVisibleTabItem(app, "tab1", 5, false);
        util.Tab.setVisibleTabItem(app, "tab1", 6, false);
        util.Tab.setVisibleTabItem(app, "tab1", 7, false);
        util.Tab.setVisibleTabItem(app, "tab1", 8, false);
    } else {
        if (val == "U02" || val == "U03" || val == "U04" || val == "U05" || val == "U06") {
            util.Tab.setVisibleTabItem(app, "tab1", 4, true);
            util.Tab.setVisibleTabItem(app, "tab1", 5, true);
            util.Tab.setVisibleTabItem(app, "tab1", 6, true);
            util.Tab.setVisibleTabItem(app, "tab1", 7, true);
        }
        if (val == "U02") {
            util.Tab.setVisibleTabItem(app, "tab1", 8, true);
        }
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}
