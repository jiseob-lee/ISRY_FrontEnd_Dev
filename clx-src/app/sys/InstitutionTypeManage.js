/************************************************
 * MemberGroupManage.js
 * Created at 2021. 11. 4. 오후 1:28:54.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    util.Submit.send(app, "subListInstituteType", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        //alert("1");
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
    
    var ds = app.lookup("dsInstituteType");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grd1");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    var newRowData = {
        "TYPE_ID": Number(ds.getMax("TYPE_ID")) + 1, 
        "TYPE_NAME": "", 
        "TYPE_LEVEL": "",
        "WORKING_AGENCY_YN": "",
        "LIST_ORDER": 0
    };
    
    if (rowCount == 0) {
        ds.addRowData(newRowData);
    } else {
        ds.insertRowData(rowIndex, true, newRowData);
    }
    
    setListOrder();

}

function setListOrder() {
    var ds = app.lookup("dsInstituteType");
    var rowCount = ds.getRowCount();
    for (var i=0; i < rowCount; i++) {
        ds.setValue(i, "LIST_ORDER", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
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

    var ds = app.lookup("dsInstituteType");
    var grd1 = app.lookup("grd1");
    var rowIndex = grd1.getSelectedRowIndex();
    ds.deleteRow(rowIndex);
    ds.commit();
    
    setListOrder();    
}


/*
 * "위로" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn8 = e.control;
    var ds = app.lookup("dsInstituteType");
    var grd1 = app.lookup("grd1");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = {
        "TYPE_ID": row.getValue("TYPE_ID"), 
        "TYPE_NAME": row.getValue("TYPE_NAME"), 
        "TYPE_LEVEL": row.getValue("TYPE_LEVEL"),
        "WORKING_AGENCY_YN": row.getValue("WORKING_AGENCY_YN"),
        "LIST_ORDER": row.getValue("LIST_ORDER")
    };
    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    ds.insertRowData(rowIndex - 1, false, newRowData);
    ds.deleteRow(rowIndex + 1);
    ds.commit();
    
    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();    

}


/*
 * "아래로" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn9 = e.control;

    var ds = app.lookup("dsInstituteType");
    var grd1 = app.lookup("grd1");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = {
        "TYPE_ID": row.getValue("TYPE_ID"), 
        "TYPE_NAME": row.getValue("TYPE_NAME"), 
        "TYPE_LEVEL": row.getValue("TYPE_LEVEL"),
        "WORKING_AGENCY_YN": row.getValue("WORKING_AGENCY_YN"),
        "LIST_ORDER": row.getValue("LIST_ORDER")
    };
        
    ds.insertRowData(rowIndex + 1, true, newRowData);
    ds.deleteRow(rowIndex);
    ds.commit();
        
    grd1.selectRows([rowIndex + 1]);
    
    setListOrder();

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

    util.Submit.send(app, "subSaveInstituteType", function(){
        alert("저장되었습니다.");
        util.Submit.send(app, "subListInstituteType", function(){});
    });
    
}
