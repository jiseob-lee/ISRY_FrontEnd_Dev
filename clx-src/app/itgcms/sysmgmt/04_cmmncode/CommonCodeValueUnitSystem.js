/************************************************
 * @파일명 : OrganizationUnitSystem.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 1. 27. 오후 2:19:19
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
    //var ipb1 = app.lookup("ipb1");
    //ipb1.value = initValue.orgCode;
    //var ipb2 = app.lookup("ipb2");
    //ipb2.value = initValue.orgName;
    
    //console.log("initValue", initValue);
    
    //console.log("codeId", initValue.codeId);
    //console.log("codeName", initValue.codeName);
    //console.log("codeLabel", initValue.codeLabel);
    //console.log("codeValue", initValue.codeValue);
    
    var dmCodeInfo = app.lookup("dmCodeInfo");
    dmCodeInfo.setValue("CODE_ID", initValue.codeId);
    dmCodeInfo.setValue("CODE_NAME", initValue.codeName);
    dmCodeInfo.setValue("CODE_LABEL", initValue.codeLabel);
    dmCodeInfo.setValue("CODE_VALUE", initValue.codeValue);
    
    util.Control.redraw(app, ["grp2"]);
    
    util.Submit.send(app, "subCodeValueUnitSystem", function(pbSuccess) {
        if (pbSuccess) {
            
        }
        //util.Submit.send(app, "subCode", function(pbSuccess) {
            //alert("저장되었습니다.");
        //});
    });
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
    
    var dmCodeInfo = app.lookup("dmCodeInfo");
    
    var cmb1 = app.lookup("cmb1");
    //alert(cmb1.text);
    //return;
    if (cmb1.value != null && cmb1.value != "") {
        var ds = app.lookup("dsCodeValueUnitSystem");
        var rowData = {
            "CMMNS_CD_ID" : dmCodeInfo.getValue("CODE_ID"),
            "CMMNS_CD_VALUE" : dmCodeInfo.getValue("CODE_VALUE"),
            "UNT_TASKWK_SE_CD" : cmb1.value,
            "UNIT_SYSTEM_NAME" : cmb1.text
        };
        if (ds.findFirstRow("UNT_TASKWK_SE_CD == '" + cmb1.value + "'") == null) {
            ds.addRowData(rowData);
            ds.commit();   
        }
    }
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
    
    var ds = app.lookup("dsCodeValueUnitSystem");
    var list = ds.getRowDataRanged();
    //console.log("list", list);
    for (var i=0; i < list.length; i++) {
        console.log("list", list[i]);
    }
    
    util.Submit.send(app, "subSaveCodeValueUnitSystem", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 util.Submit.send(app, "subCodeValueUnitSystem", function(pbSuccess) {
					
				});
			 });
        }
    });
}


/*
 * "삭제" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var grd1 = app.lookup("grd1");
    var rowIndex = grd1.getSelectedRowIndex();
    
    //alert(grd1.getSelectedRowIndex());
    
    var ds = app.lookup("dsCodeValueUnitSystem");
    ds.deleteRow(rowIndex);
    ds.commit();
}

/*
 * "닫기" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    app.close();
}
