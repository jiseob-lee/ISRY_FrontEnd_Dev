/************************************************
 * @파일명 : CommonCodeSystem.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2021. 12. 30. 오후 5:38:53
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var initValue =  app.getHostProperty("initValue");
    var ipb1 = app.lookup("ipb1");
    ipb1.value = initValue.codeId;
    var ipb2 = app.lookup("ipb2");
    ipb2.value = initValue.codeName;
    
    var dmCommonCode = app.lookup("dmCommonCode");
    dmCommonCode.setValue("CMMNS_CD_ID", initValue.codeId);
    
    util.Submit.send(app, "subUnitSystem", function(pbSuccess) {
        if (pbSuccess) {
            var cmb1 = app.lookup("cmb1");
            cmb1.value = "";
        }
    });
}


/*
 * "저장" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    //var ds = app.lookup("dsUnitSystem");
    //alert(ds.getRowCount());
    
    util.Submit.send(app, "subSaveCommonCodeSystem", function(pbSuccess) {
        //util.Submit.send(app, "subCode", function(){
        if (pbSuccess) {
            
            util.Msg.alert(app, "저장되었습니다.");
            
            
            //var dmCommonCode = app.lookup("dmCommonCode");
            //var codeId = dmCommonCode.setValue("CMMNS_CD_ID");
            
            //** @type cpr.data.DataSet */
            //var dsUnitSystem = app.lookup("dsUnitSystem");
            //var arr = new Array();
            //for (var i=0; i < dsUnitSystem.getRowCount(); i++) {
                //arr.push(dsUnitSystem.getRow().getValue("UNT_SYS_SE_CD"));
            //}
            
            //app.getHost().returnValue = codeId+ "|" + arr.join(",");
            
            //app.close();
            
        }
        //});
    });
}


/*
 * "Button" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    if (!confirm("삭제하시겠습니까?")) {
        return;
    }
    
    var grd1 = app.lookup("grd1");
    var rowIndex = grd1.getSelectedRowIndex();
    
    //alert(grd1.getSelectedRowIndex());
    
    var ds = app.lookup("dsUnitSystem");
    ds.deleteRow(rowIndex);
    ds.commit();
}


/*
 * "추가" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    var dmCommonCode = app.lookup("dmCommonCode");
    var codeId = dmCommonCode.getValue("CMMNS_CD_ID");
    
    var cmb1 = app.lookup("cmb1");
    //alert(cmb1.text);
    //return;
    if (cmb1.value != null && cmb1.value != "") {
        var ds = app.lookup("dsUnitSystem");
        var rowData = {
            "CMMNS_CD_ID" : codeId,
            "UNT_SYS_SE_CD" : cmb1.value,
            "SYSTEM_NAME" : cmb1.text,
            "DEL" : ""
        };
        if (ds.findFirstRow("UNT_SYS_SE_CD == '" + cmb1.value + "'") == null) {
            ds.addRowData(rowData);
            ds.commit();   
        }
    }
}
