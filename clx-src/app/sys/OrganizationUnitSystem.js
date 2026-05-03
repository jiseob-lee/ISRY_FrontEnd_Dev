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
    var ipb2 = app.lookup("ipb2");
    ipb2.value = initValue.orgName;
    
    var dmOrgInfo = app.lookup("dmOrgInfo");
    dmOrgInfo.setValue("ORG_CODE", initValue.orgCode);
    dmOrgInfo.setValue("ORG_NAME", initValue.orgName);
    
    util.Submit.send(app, "subOrgUnitSystem", function(){
        //util.Submit.send(app, "subCode", function(){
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
    
    var dmCommonCode = app.lookup("dmOrgInfo");
    var orgCode = dmCommonCode.getValue("ORG_CODE");
    
    var cmb1 = app.lookup("cmb1");
    //alert(cmb1.text);
    //return;
    if (cmb1.value != null && cmb1.value != "") {
        var ds = app.lookup("dsOrgUnitSystem");
        var rowData = {
            "INST_CD" : orgCode,
            "UNT_SYS_SE_CD" : cmb1.value,
            "UNIT_SYSTEM_NAME" : cmb1.text,
            "DEL" : ""
        };
        if (ds.findFirstRow("UNT_SYS_SE_CD == '" + cmb1.value + "'") == null) {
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
    
    util.Submit.send(app, "subSaveOrgUnitSystem", function(pbSuccess) {
        if (pbSuccess) {
            //util.Submit.send(app, "subCode", function(){
                alert("저장되었습니다.");
                
                var dsOrgUnitSystem = app.lookup("dsOrgUnitSystem");
                
                var returnValue1 = ",";
                var returnValue2 = "";
                for (var i=0; i < dsOrgUnitSystem.getRowCount(); i++) {
                	var unitSystem = dsOrgUnitSystem.getRow(i).getRowData();
                	returnValue1 += unitSystem["UNT_SYS_SE_CD"] + ","
                	returnValue2 += ", " + unitSystem["UNIT_SYSTEM_NAME"];
                }
                
                //if (dsOrgUnitSystem.getRowCount() > 1) {
                	//returnValue2 = dsOrgUnitSystem.getRowCount() + "개 시스템";
                //}
                
                if (dsOrgUnitSystem.getRowCount() > 0) {
                    returnValue2 = returnValue2.substring(2);
                    if (dsOrgUnitSystem.getRowCount() > 1) {
                        returnValue2 = "(" + dsOrgUnitSystem.getRowCount() + ") " + returnValue2;
                    }
                }
                
                //console.log("returnValue", returnValue);
                
				app.getHost().returnValue = returnValue1 + "|" + returnValue2 + "|" + dsOrgUnitSystem.getRowCount();
	
                app.close();
            //});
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
    
    var ds = app.lookup("dsOrgUnitSystem");
    ds.deleteRow(rowIndex);
    ds.commit();
}
