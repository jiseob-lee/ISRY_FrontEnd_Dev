/************************************************
 * @파일명 : AddressMulti.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 5. 18. 오후 2:58:18
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 수정: 2022.08.05 Kim.Myeong.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");  
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue( "UNT_TASKWK_SE_CD", untTaskwk);
    /* 당월 01일로 셋팅*/
    voDsMap.setValue( "REG_BGNG_YMD",   DateUtil.getFewMonthAgoDate(1, 0)["startDate"]);
    voDsMap.setValue( "REG_END_YMD",    DateUtil.getFewMonthAgoDate(1, 0)["endDate"]);
    util.Control.redraw(app, "grpSearch");
//    doList();
    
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
            if (rowData["TRPR_INFO_NO"] == selectedRows[j]["TRPR_INFO_NO"]) {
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
    
    //console.log("sels", sels);
    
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
    if(dsAddress2.getRowCount() == 0){
        util.Msg.alert(app, "선택된 대상자가 없습니다.");
        return;
    }
    
    var rows = dsAddress2.getRowDataRanged();
    
    app.getHost().returnValue = dsAddress2;  
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearch2Clear(e){
    var btnSearch2 = e.control;
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    dmSearch.setValue("TRPR_NM", "");
    dmSearch.setValue("EML_ADDR", "");
    dmSearch.setValue("MBL_TELNO", "");
    dmSearch.setValue("USER_ID", "");
    dmSearch.setValue("LEGAL_REPRESENTATIVE", "");
    dmSearch.setValue("TARGET_PERSON", "");
    dmSearch.setValue("REGION_CODE", "");
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearch2Search(e){
    var btnSearch2 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    if (
        (dmSearch.getValue("TRPR_NM") == null || dmSearch.getValue("TRPR_NM") == "") &&
        (dmSearch.getValue("EML_ADDR") == null || dmSearch.getValue("EML_ADDR") == "") &&
        (dmSearch.getValue("MBL_TELNO") == null || dmSearch.getValue("MBL_TELNO") == "") &&
        (dmSearch.getValue("USER_ID") == null || dmSearch.getValue("USER_ID") == "") &&
        (dmSearch.getValue("LEGAL_REPRESENTATIVE") == null || dmSearch.getValue("LEGAL_REPRESENTATIVE") == "") &&
        (dmSearch.getValue("TARGET_PERSON") == null || dmSearch.getValue("TARGET_PERSON") == "") &&
        (dmSearch.getValue("REGION_CODE") == null || dmSearch.getValue("REGION_CODE") == "") &&
        (dmSearch.getValue("REGION_SIDO") == null || dmSearch.getValue("REGION_SIDO") == "") &&
        (dmSearch.getValue("REGION_SGG") == null || dmSearch.getValue("REGION_SGG") == "") 
    ) {
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageRowCount", "20");
    dmPage.setValue("pageNo", "1");
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
                    
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");

        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearch2Search2(e){
    var btnSearch2 = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearch2Clear2(e){
    var voDsMap = app.lookup("dmSearch");
    voDsMap.clear();
    voDsMap.setValue( "UNT_TASKWK_SE_CD", untTaskwk);
    /* 당월 01일로 셋팅*/
    voDsMap.setValue( "REG_BGNG_YMD",   DateUtil.getFewMonthAgoDate(1, 0)["startDate"]);
    voDsMap.setValue( "REG_END_YMD",    DateUtil.getFewMonthAgoDate(1, 0)["endDate"]);
    util.Control.redraw(app, "grpSearch");
}
