/************************************************
 * RightsGroupManage.js
 * Created at 2021. 10. 28. 오전 9:35:30.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
    util.Submit.send(app, "subAuthGrp", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        util.Control.redraw(app, ["btn1", "btn2", "btn3", "btn4"]);
        //alert("1");
    });

}

/*
 * "신규" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;

    var ds = app.lookup("dsAuthGrp");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grdList");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    util.Submit.send(app, "subMaxAuthrtId", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMaxAuthrtId = app.lookup("dmMaxAuthrtId");
            var maxAuthrtId = dmMaxAuthrtId.getValue("MAX_AUTHRT_ID");
            
            var newRowData = {
                "AUTHRT_ID": maxAuthrtId,
                "DEL_YN": "N"
            };
            
            if (rowCount == 0) {
                ds.addRowData(newRowData);
            } else {
                
                //var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
                
                //for (; i < rowCount; i++) {
                    //if (ds.getRow(i).getValue("menuLvl") <= menuLvl) {
                        //break;
                    //}
                //}
                
                //alert("i : " + i);
                
                //dsOrganization.insertRowData(i, i < rowCount ? false : true, newRowData);
                ds.insertRowData(rowIndex, true, newRowData);
            }
            
            setListOrder();
        }
    });
}

function setListOrder() {
    var ds = app.lookup("dsAuthGrp");
    var rowCount = ds.getRowCount();
    for (var i=0; i < rowCount; i++) {
        ds.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
}


/*
 * "위로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsAuthGrp");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = row.getRowData();
    //var newRowData = {
        //"AUTHRT_ID": row.getValue("AUTHRT_ID"),
        //"AUTHRT_NM": row.getValue("AUTHRT_NM"),
        //"INST_TYPE_SE_CD": row.getValue("INST_TYPE_SE_CD"),
        //"INST_CD": row.getValue("INST_CD"),
        //"DEL_YN": row.getValue("DEL_YN"),
        //"RM_CN": row.getValue("RM_CN"),
        //"SRTNG_SQNCE": row.getValue("SRTNG_SQNCE")
    //};
    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    ds.insertRowData(rowIndex - 1, false, newRowData);
    ds.deleteRow(rowIndex + 1);
    ds.commit();
    
    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();
}

/*
 * "아래로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick3(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsAuthGrp");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = row.getRowData();
    //var newRowData = {
        //"AUTHRT_ID": row.getValue("AUTHRT_ID"),
        //"AUTHRT_NM": row.getValue("AUTHRT_NM"),
        //"INST_TYPE_SE_CD": row.getValue("INST_TYPE_SE_CD"),
        //"INST_CD": row.getValue("INST_CD"),
        //"DEL_YN": row.getValue("DEL_YN"),
        //"RM_CN": row.getValue("RM_CN"),
        //"SRTNG_SQNCE": row.getValue("SRTNG_SQNCE")
    //};
        
    ds.insertRowData(rowIndex + 1, true, newRowData);
    ds.deleteRow(rowIndex);
    ds.commit();
        
    grd1.selectRows([rowIndex + 1]);
    
    setListOrder();
}


/*
 * "저장" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick4(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;

    util.Submit.send(app, "subSaveAuthGrp", function(pbSuccess) {
        if (pbSuccess) {
            alert("저장되었습니다.");
            //util.Control.redraw(app, ["tre1"]);
            util.Submit.send(app, "subAuthGrp", function(){});
        }
    });
}
