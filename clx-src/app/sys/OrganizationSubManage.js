/************************************************
 * @파일명 : OrganizationSubManage.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2021. 12. 28. 오후 5:04:23
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.Submit.send(app, "subOrg", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        util.Control.redraw(app, ["tre1"]);
        //alert("1 : " + dsOrg.getRowCount());
        //console.log(dsOrg.getRowCount());
        //console.log(dsOrg.getRow(0).getRowData());
    });

    var cbx1 = app.lookup("cbx1");
    cbx1.style.addClass("cl-nodatamsg");
}


/*
 * "신규" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var ds = app.lookup("dsSubOrg");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grd2");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    var tre1 = app.lookup("tre1");
    
    var newRowData = {
        "SUB_ORG_ID": Number(ds.getMax("SUB_ORG_ID")) + 1, 
        "ORG_CODE": tre1.getSelectionFirst().value, 
        "ORG_NAME": tre1.getSelectionFirst().label,
        "SUB_ORG_NAME": "",
        "ENG_CTPV_NM": "",
        "CTPV_NM": "",
        "CTPV_SGG_CD": "",
        "SGG_NM": "",
        "DEL_YN": "N",
        "INDCT_ORD": 0
    };
    
    if (rowCount == 0) {
        ds.addRowData(newRowData);
    } else {
        ds.insertRowData(rowIndex, true, newRowData);
    }
    
    setListOrder();
    
}

function setListOrder() {
    var ds = app.lookup("dsSubOrg");
    var rowCount = ds.getRowCount();
    for (var i=0; i < rowCount; i++) {
        ds.setValue(i, "INDCT_ORD", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
}


/*
 * "위로" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    var ds = app.lookup("dsSubOrg");
    var grd1 = app.lookup("grd2");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = {
        "SUB_ORG_ID": row.getValue("SUB_ORG_ID"), 
        "ORG_CODE": row.getValue("ORG_CODE"), 
        "ORG_NAME": row.getValue("ORG_NAME"),
        "SUB_ORG_NAME": row.getValue("SUB_ORG_NAME"),
        "ENG_CTPV_NM": row.getValue("ENG_CTPV_NM"),
        "CTPV_NM": row.getValue("CTPV_NM"),
        "CTPV_SGG_CD": row.getValue("CTPV_SGG_CD"),
        "SGG_NM": row.getValue("SGG_NM"),
        "DEL_YN": row.getValue("DEL_YN"),
        "INDCT_ORD": row.getValue("INDCT_ORD")
    };
    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    ds.insertRowData(rowIndex - 1, false, newRowData);
    ds.deleteRow(rowIndex + 1);
    ds.commit();
    
    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();    
    
}


/*
 * "아래로" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var ds = app.lookup("dsSubOrg");
    var grd1 = app.lookup("grd2");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = {
        "SUB_ORG_ID": row.getValue("SUB_ORG_ID"), 
        "ORG_CODE": row.getValue("ORG_CODE"), 
        "ORG_NAME": row.getValue("ORG_NAME"),
        "SUB_ORG_NAME": row.getValue("SUB_ORG_NAME"),
        "ENG_CTPV_NM": row.getValue("ENG_CTPV_NM"),
        "CTPV_NM": row.getValue("CTPV_NM"),
        "CTPV_SGG_CD": row.getValue("CTPV_SGG_CD"),
        "SGG_NM": row.getValue("SGG_NM"),
        "DEL_YN": row.getValue("DEL_YN"),
        "INDCT_ORD": row.getValue("INDCT_ORD")
    };
        
    ds.insertRowData(rowIndex + 1, true, newRowData);
    ds.deleteRow(rowIndex);
    ds.commit();
        
    grd1.selectRows([rowIndex + 1]);
    
    setListOrder();
    
}


/*
 * "저장" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn4 = e.control;
    
    util.Submit.send(app, "subSaveSubOrg", function(){
        
        alert("저장되었습니다.");
        //util.Control.redraw(app, ["tre1"]);
        util.Submit.send(app, "subOrgSub", function(){});

    });
    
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
    
    //alert(cmb1.value);
    
    var grd2 = app.lookup("grd2");
    grd2.getRow(grd2.getSelectedRowIndex()).setValue("CTPV_SGG_CD", "");
    ///** @type cpr.controls.ComboBox */      
    //var cmb2 = grd2.detail.getControl(6);
        
    //var cmb2 = app.lookup("cmb2");
    ///** @type cpr.controls.ComboBox */
    //var cmb2 = cmb1.getNextControl();
    //cmb2.setFilter("ENG_CTPV_NM == '" + cmb1.value + "'");
    //alert(cmb2.value + " : " + cmb2.getItemByValue(cmb2.value).label);
    //alert(cmb2.);
}


/*
 * 트리에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onTre1ItemClick(/* cpr.events.CItemEvent */ e){
    /** 
     * @type cpr.controls.Tree
     */
    var tre1 = e.control;
    
    var dmOrg = app.lookup("dmOrg");
    dmOrg.setValue("orgCode", tre1.getSelectionFirst().value);
    
    util.Submit.send(app, "subOrgSub", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        //alert("1");
    });
    
}
