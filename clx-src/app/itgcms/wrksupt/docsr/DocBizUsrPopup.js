/************************************************
 * @파일명 : DocBizUsrPopup.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 6. 24. 오후 3:53:39
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
//=================================================================================
// [Function]
//=================================================================================     
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    var dmSearch = app.lookup("dmSearch");
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    var dmSearch = app.lookup("dmSearch");
    console.log(" code search : ", app.lookup("dmSearch").getDatas())
    if ((dmSearch.getValue("SRVC_BIZ_NO") == null || dmSearch.getValue("SRVC_BIZ_NO") == "") &&
            (dmSearch.getValue("SRVC_EXCN_BIZ_NO") == null || dmSearch.getValue("SRVC_EXCN_BIZ_NO") == "")) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;        
    }
    
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 서비스 사업 변경 시 이벤트
 */
function onCmb2SelectionChange(e){
    var cmb2 = e.control;
    
    console.log("util.DataMap.dmSearch", util.DataMap.getValue(app, "dmSearch", "SRVC_BIZ_NO"));
    util.DataMap.setValue(app, "dmSearch", "SRVC_EXCN_BIZ_NO", "");
    util.Submit.send(app, "subOnload2", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
}



function doList() {
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            console.log("dsAddress  : " , app.lookup("dsAddress").getRowDataRanged())
        }
    });
}

/*
 * "위에서 추가" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    var grd1 = app.lookup("grd1");
    var sels = grd1.getCheckRowIndices();
    
    var dsAddress = app.lookup("dsAddress");
    
    //console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    var dsAddress2 = app.lookup("dsAddress2");
    var selectedRows = dsAddress2.getRowDataRanged();
    
    for (var i=0; i < sels.length; i++) {
        var rowData = dsAddress.getRowData(sels[i]);
        var exists = false;
        for (var j=0; j < selectedRows.length; j++) {
            if (rowData["MEMBER_NO"] == selectedRows[j]["MEMBER_NO"]) {
                exists = true;
                break;
            }
        }
        
        if (!exists) {
            dsAddress2.addRowData(rowData);
        }
    }
    
    dsAddress2.commit();
}

/*
 * "아래에서 삭제" 버튼(btnAdd3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd3Click(e){
    var btnAdd3 = e.control;
    var grd2 = app.lookup("grd2");
    var sels = grd2.getCheckRowIndices();
    
    //var dsAddress = app.lookup("dsAddress");
    var dsAddress2 = app.lookup("dsAddress2");
    
    console.log("sels", sels);
    
    if (sels == null || sels.length == 0) {
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return;
    }
    
    for (var i=0; i < sels.length; i++) {
        dsAddress2.deleteRow(sels[i]);
    }
    
    dsAddress2.commit();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    var dsAddress2 = app.lookup("dsAddress2")
    
    var rows = dsAddress2.getRowDataRanged();
    var result = [];
    for (var i=0; i < rows.length; i++) {

        var data = rows[i]["USER_ID"] + "|" + rows[i]["FLNM"] + "|" + rows[i]["INST_NO"] + "|" + rows[i]["SXDC_SE_CD"] + "|" + rows[i]["MBL_TELNO"] + "|" + rows[i]["EML_ADDR"] 
            + "|" + rows[i]["UNT_TASKWK_SE_CD"] + "|" + rows[i]["INST_NM"] + "|" + rows[i]["MEMBER_TYPE"] + "|" + rows[i]["MEMBER_NO"] + "|" + rows[i]["WRD_TELNO"];
        result.push(data); 
    }
    
    app.getHost().returnValue = result.join("^"); 
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
   var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("SRVC_BIZ_NO", "");
    dmSearch.setValue("SRVC_EXCN_BIZ_NO", "");
    dmSearch.setValue("PIC_NM_ENCPT", "");
    dmSearch.setValue("USER_ID", "");
    

    util.Control.redraw(app, ["grpSearchContents"]);
}
