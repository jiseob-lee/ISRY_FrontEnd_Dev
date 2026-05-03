/************************************************
 * @파일명 : probmSttsInqPop.js
 * @프로그램명 :  
 * @작성자 : Kwon.Min.Seo
 * @작성일자: 2022. 5. 12. 오전 9:19:44
 * @수정로그 : 
 * [일자, 수정자] 내용
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//=================================================================================
// [Function]
//=================================================================================     
/**
 * 조회 기능 처리
 */
function search() {

    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;

    doList();
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    util.DataSet.clear(app, "dsList");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if(pbSuccess) {
            if(psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
//                rowCntCheck(); // 검색 후 그리드 목록 1개 일시 검색된 row 호출 페이지로 return 후 창 닫기
            }

            util.Control.setFocus(app, "cmb_SRVC_RESRCE_LCLAS_SE_CD");
        }
    });
}

/**
 *  검색 데이터 조회 후 리턴행 1개일시 해당 1개 로우데이터값 호출화면으로 return 후 팝업창 닫기
 */
function rowCntCheck(){

    var rowCnt        = util.Grid.getRowCount(app, "probmSttsList");                      // 그리드의 로우 갯수 반환 
    var rowIdx        = util.Grid.getIndex   (app, "probmSttsList");                      // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow (app, "probmSttsList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    // 그리도 검색 후 선택된 데이터 1개일시 해당로우 데이터값 호출화면으로 return    
    if(rowCnt == 1){
        app.close(selectRowData);
    
    // 검색 데이터가 없을시 안내 Alert     
    } else if (rowCnt == 0) {
        util.Msg.alert(app, "검색된 데이터가 없습니다.", null, null, "서비스 목록", null);
    }
}

/**
 * 청소년상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
 
    PROBM_STTS_LCLAS_SE_CD 청소년상태대분류
    PROBM_STTS_MLSFC_SE_CD 청소년상태중분류
    PROBM_STTS_SCLAS_SE_CD 청소년상태소분류
    PROBM_CAS_LCLAS_SE_CD  상태원인대분류
    PROBM_CAS_SCLAS_SE_CD  상태원인소분류
 */
function selectProbmSection(vsNewVal, CodeId) {

    // param Null 일경우 return false
//    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId))   return false;

    // 상위코드 선택여부 체크
    //comboSelectUpCmmnsCheck(CodeId);

    // 청소년상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb_SRVC_RESRCE_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    
    // 청소년상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");

        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

    // 청소년상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");

        // 중분류 변경시 하위 콤보 초기화
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

    // 청소년상태소분류
    } else if (CodeId == "PROBM_STTS_SCLAS_SE_CD") {
        // 소분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");

        // 소분류 변경시 하위 콤보 초기화
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

    // 상태원인대분류
    } else if (CodeId == "PROBM_CAS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");

        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv5.putValue("");
    }

    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount(), vcCmbProbmLv4.getItemCount(), vcCmbProbmLv5.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
        //console.log("rowCnt=[" + idx + "] = " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt  == 1) {
            /* 하위분류 없음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmb_SRVC_RESRCE_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmb_SRVC_RESRCE_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmb_SRVC_RESRCE_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmb_SRVC_RESRCE_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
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
function onBodyLoad(/* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    if(voInitValue){
        var voDsMap = app.lookup("dmSearch");

        voDsMap.setValue("PROBM_STTS_LCLAS_SE_CD", voInitValue["PROBM_STTS_LCLAS_SE_CD"]); // 청소년상태대분류구분코드
        voDsMap.setValue("PROBM_STTS_MLSFC_SE_CD", voInitValue["PROBM_STTS_MLSFC_SE_CD"]); // 청소년상태중분류구분코드
        voDsMap.setValue("PROBM_STTS_SCLAS_SE_CD", voInitValue["PROBM_STTS_SCLAS_SE_CD"]); // 청소년상태소분류구분코드
        voDsMap.setValue("PROBM_CAS_LCLAS_SE_CD" , voInitValue["PROBM_CAS_LCLAS_SE_CD"]);  // 상태원인대분류구분코드
        voDsMap.setValue("PROBM_CAS_SCLAS_SE_CD" , voInitValue["PROBM_CAS_SCLAS_SE_CD"]);  // 상태원인소분류구분코드
        voDsMap.setValue("UNT_TASKWK_SE_CD"      , untTaskwk);                             // 단위업무구분코드

        util.Control.redraw(app, "grpSearch");   // grp2
    }

    var rowIdx              = util.Grid.getIndex(app, "probmSttsList");
    var VoProbmCasLclasSeCd = util.DataSet.getValue(app, "dsList", rowIdx, "PROBM_CAS_LCLAS_SE_CD");

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if(pbSuccess) {
            app.lookup("cmb_SRVC_RESRCE_LCLAS_SE_CD").selectItem(0);

            // 화면 목록 호출
            doList();
        }
    });
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){

    var btnClose = e.control;

    app.close();
}

///*
// * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtnSaveClick(e){
//
//    var btnSave = e.control;
//    
//    var vnRowIdx = util.Grid.getIndex(app, "probmSttsList");   
//    var voRowData = util.Grid.getDataRow(app, "probmSttsList", vnRowIdx).getRowData();
//   
//    app.close(voRowData);
//}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(e){

    var btn2 = e.control;

    app.close();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){

    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){

    var btnReset = e.control;

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk); // 단위업무구분코드

    // 2. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 3. 청소년상태중분류/소분류/상태원인대분류/소분류 비활성화 셋팅
    util.Control.setEnable(app, false, "cmb_SRVC_RESRCE_MLSFC_SE_CD");
    util.Control.setEnable(app, false, "cmb_SRVC_RESRCE_SCLAS_SE_CD");
    util.Control.setEnable(app, false, "cmb_PROBM_CAS_LCLAS_SE_CD");
    util.Control.setEnable(app, false, "cmb_PROBM_CAS_SCLAS_SE_CD");

    doList();
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){

    var btn1 = e.control;

    var rowIdx        = util.Grid.getIndex  (app, "probmSttsList");                      // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "probmSttsList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    app.close(selectRowData);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onSrvcResrceListRowDblclick(e){
    
    var srvcResrceList = e.control;
    
    var rowIdx        = util.Grid.getIndex  (app, "probmSttsList");                      // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData = util.Grid.getDataRow(app, "probmSttsList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환

    app.close(selectRowData);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 청소년상태_대분류
 */
function onCmb_SRVC_RESRCE_LCLAS_SE_CDSelectionChange(e){
    
    var cmb_SRVC_RESRCE_LCLAS_SE_CD = e.control;
    
    var vaNewSelt = e.newSelection;
    
    // 청소년상태 대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;

    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 청소년상태_중분류
 */
function onCmb_SRVC_RESRCE_MLSFC_SE_CDSelectionChange(e){
    
    var cmb_SRVC_RESRCE_MLSFC_SE_CD = e.control;
    
    var vaNewSelt = e.newSelection;
    
    // 청소년상태 중분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;

    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 청소년상태_소분류
 */
function onCmb_SRVC_RESRCE_SCLAS_SE_CDSelectionChange(e){
    
    var cmb_SRVC_RESRCE_SCLAS_SE_CD = e.control;
    
    var vaNewSelt = e.newSelection;

    // 청소년상태 소분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;

    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 상태원인_대분류
 */
function onCmb_PROBM_CAS_LCLAS_SE_CDSelectionChange(e){
    
    var cmb_PROBM_CAS_LCLAS_SE_CD = e.control;
    
    // 상태원인 대분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;

    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 상태원인_소분류
 */
function onCmb_PROBM_CAS_SCLAS_SE_CDSelectionChange(e){
    
    var cmb_PROBM_CAS_SCLAS_SE_CD = e.control;

    // 상태원인 소분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;

    selectProbmSection(vsNewVal, "PROBM_CAS_SCLAS_SE_CD");
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }
}
