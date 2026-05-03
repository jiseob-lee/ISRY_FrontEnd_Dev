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

    if (initValue["viewOnly"] != null && initValue["viewOnly"] == "1") {
        var grd1 = app.lookup("grd1");
        //grd1.columnVisible(0, false);
        grd1.columnVisible(3, false);
    }
    
    var ipb1 = app.lookup("ipb1");
    ipb1.value = "";
    
    var dsOrganization = app.lookup("dsOrganization");
    dsOrganization.clear();
}


/*
 * "검색" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {

        }
    });
}


/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    app.close();
}


/*
 * "선택" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    var grd1 = app.lookup("grd1");
    var rowIndex = grd1.getSelectedRowIndex();
    var instNo = grd1.getCellValue(rowIndex, 1);
    var instNm = grd1.getCellValue(rowIndex, 2);
    var instTypeSeCd = grd1.getCellValue(rowIndex, 3);

    app.getHost().returnValue = instNo + "|" + instNm + "|" + instTypeSeCd;
    app.close();
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb1Keydown(e){
    var ipb1 = e.control;
    
    if (e.keyCode == 13) {
        app.lookup("btn1").click();
    }
}
