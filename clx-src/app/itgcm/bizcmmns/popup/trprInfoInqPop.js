/************************************************
 * @파일명 : trprInfoInqPop.clx.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 11. 오전 9:19:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 수정: Kim.Myeong.Hee 2022.08.10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무
var vsTrprInfoNo  = "";     // 대상자정보번호(TR)
var sChkCd        = 0;      /* 호출화면에서 넘어오는 파라미터(1,.....,5)*/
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

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    // 화면 목록 호출
    doList();
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");

    var currentMonth = moment().subtract("0", "month").format("YYYYMM01");
    var twoAgoMonth  = moment().subtract("3", "month").format("YYYYMM01");    
    
    if(! ValueUtil.isNull(voInitValue)){
        var voDsMap = app.lookup("dmSearch");
        var voDsMap1 = app.lookup("dmParam");
        
        //받아온값 화면에 세팅용
        voDsMap.setValue("TRPR_NM"              , voInitValue["TRPR_NM"]);           // 대상자명
        voDsMap.setValue("MBL_TELNO"            , voInitValue["MBL_TELNO"]);         // 휴대전화번호
        voDsMap.setValue("TRPR_TELNO"           , voInitValue["TRPR_TELNO"]);        // 전화번호
        voDsMap.setValue("EML_ADDR"             , voInitValue["EML_ADDR"]);          // 이메일
        voDsMap.setValue("CHK_CD"               , voInitValue["CHK_CD"]);            // 사례진행구분코드 조건 검색 위해 (null,1), 2 검색조건 구분
        
        //20230629 이승재 - 증명서 판단 위한 코드 시작
        if(voInitValue.CRTF_CODE != undefined){
            voDsMap.setValue("CRTF_CODE"            , voInitValue["CRTF_CODE"]);      // 증명서일 경우 'Y
        }
        //20230629 이승재 - 증명서 판단 위한 코드 시작
        
        /* CHK_CD : 체크코드*/
        sChkCd  = voInitValue["CHK_CD"];
        
        voDsMap.setValue("REG_BGNG_YMD"         , twoAgoMonth);           // 등록시작일자
        voDsMap.setValue("REG_END_YMD"          , vsToday);                // 등록종료일자
        voDsMap.setValue("UNT_TASKWK_SE_CD"     , untTaskwkSeCd);          // 담당자의 단위업무구분
        voDsMap.setValue("UNT_TASKWK"           , untTaskwk);              // 좌측상단 체크박스(단위업무)
        if(!ValueUtil.isNull(voInitValue["MENU_VALUE"])){
            voDsMap.setValue("MENU_VALUE"           , voInitValue["MENU_VALUE"]);
        }
        voDsMap1.setValue("UNT_TASKWK_SE_CD"    , untTaskwkSeCd);
        
        util.Control.redraw(app, "grpSearch");   // 검색그룹
        
    }
    //  상담예약일정등록 및 집단제공(계획)용
    if(voInitValue["CHK_CD"] == 5){
        var UntCellIdx = app.lookup("trprInfoList").getCellIndex("UNT_TASKWK_SE_CD");
        var ChkCellIdx = app.lookup("trprInfoList").getCellIndex("ChkBox");
        
//        console.log("CHK_CD == 1 받아옴");  OK. 
//        console.log("UntCellIdx = " + UntCellIdx);
        
        app.lookup("trprInfoList").columnVisible(UntCellIdx, false);
        app.lookup("trprInfoList").columnVisible(ChkCellIdx, true);
           
        
    }    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
//        if (pbSuccess) {
//            // 조회 버튼 클릭                       
//            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
//        }
        // 화면 목록 호출
            doList();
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

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var voDmParam     = app.lookup("dmParam");
    var voDsMap       = app.lookup("dmSearch");
    var vcGrdList     = app.lookup("trprInfoList");
    var vdsGrdList    = app.lookup("dsTrprInfo");
    var vdsSaveList   = app.lookup("dsTrprInfoSave");
    var vsRowCnt      = vcGrdList.getRowCount();
    var vsChkCnt      = vcGrdList.getCheckRowIndices();
    var grdRowIdx     = vcGrdList.getSelectedRowIndex();
        
    var rowIdx        = app.lookup("trprInfoList").getSelectedRowIndex();
    var selectRowData = app.lookup("dsTrprInfo").getRowData(rowIdx);
    
    voDmParam.reset();       // 식별대상 변경시 dataMap reset
    voDmParam.build(selectRowData);   // 선택한 식별대상으로 식별대상 변경
    voDmParam.setValue("NOW_TRPR_INFO_NO", util.Grid.getCellValue(app, "trprInfoList", "TRPR_INFO_NO", util.Grid.getIndex(app, "trprInfoList")));
//    voDmParam.setValue("PIC_UNT_TASKWK_SE_CD", untTaskwkSeCd);
    voDmParam.setValue("PIC_UNT_TASKWK_SE_CD", untTaskwk);
    
    if (sChkCd != 5){
        if (grdRowIdx == -1){
            util.Msg.alert(app, "대상자가 선택되지 않았습니다.\n대상자를 선택바랍니다.", null, function(){
            }, "대상자정보");            
        }else{
            
            var rowData = vdsGrdList.getRowData(grdRowIdx);
//            console.log(rowData);
            app.close(rowData);    
            
        }
    }
    
    /*2022-11-02 YOO.CHI.HOON 김성옥 매니저님 요청
      디딤,드림 상담예약일정 등록시 대상자정보 다건 가져옴이 필요함*/
    if (sChkCd == 5){
        if (vsChkCnt.length == 0){
            util.Msg.alert(app, "대상자가 선택되지 않았습니다.\n대상자를 선택바랍니다.", null, function(){
            }, "대상자정보");
        }else {
            
            var rowDatas = app.lookup("dsReturnTrprInfo").getRowDataRanged();
//            console.log(rowDatas);
            app.close(rowDatas);            
            
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
        
    util.DataSet.clear(app, "dsReturnTrprInfo");        

    var VoCmnFrstRegDt= app.lookup("cmn_FRST_REG_DT"); 
    
    var VoRegBgngYmd = VoCmnFrstRegDt.startDate;
    var VoRegEndYmd  = VoCmnFrstRegDt.endDate;
    
    var VoFrstRegDt = util.Control.getValue(app, "cmn_FRST_REG_DT");
    var VoTrprNm = util.Control.getValue(app, "ipb_TRPR_NM");
    var VoTrprBrthYmd = util.Control.getValue(app, "dti_TRPR_BRTH_YMD");
    var VoEmlAddr = util.Control.getValue(app, "ipb_EML_ADDR");
    var VoSnsSeCd1 = util.Control.getValue(app, "cmb_SNS_SE_CD1");
    var VoMsngrId = util.Control.getValue(app, "ipb_MSNGR_ID");
    var VoMblTelno = util.Control.getValue(app, "ipb_MBL_TELNO");
    var VoTrprTelno = util.Control.getValue(app, "ipb_TRPR_TELNO");
    var VoPstAddr = util.Control.getValue(app, "ipb_PST_ADDR");
    var VoRegBgngYmd = VoCmnFrstRegDt.startDate;
    var VoRegEndYmd = VoCmnFrstRegDt.endDate;
    
    if((!VoRegBgngYmd == "" && VoRegEndYmd == "") ||(VoRegBgngYmd == "" && !VoRegEndYmd == "")){
        alert("등록시작/종료일자를 모두 입력 바랍니다.");
    }
    
    if (!util.validate(app, "cmn_FRST_REG_DT")) return false; // 등록일자
    
    util.Control.getValue(app, "cmn_FRST_REG_DT");
    
    if(VoRegBgngYmd  == "" && VoRegEndYmd == "" && VoTrprNm    == "" &&
       VoTrprBrthYmd == "" && VoEmlAddr   == "" && VoSnsSeCd1  == "" && 
       VoMsngrId     == "" && VoMblTelno  == "" && VoTrprTelno == "" && VoPstAddr == "" ){
           
           alert("조회조건을 한가지이상 입력 바랍니다.");
        
        return false;
    }
    
    search();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onTrprInfoListRowDblclick(e){
    var trprInfoList = e.control;
    
    var vcGrdList     = app.lookup("trprInfoList");
    var vdsGrdList    = app.lookup("dsTrprInfo");
    var grdRowIdx     = vcGrdList.getSelectedRowIndex();
        
    if (sChkCd != 5){
        
        var rowData = vdsGrdList.getRowData(grdRowIdx);
        app.close(rowData);          
        
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e){
    var comBtnSearch2 = e.control;
    
        util.DataMap.reset(app, "dmSearch");
        
        util.DataSet.clear(app, "dsReturnTrprInfo");
        app.lookup("trprInfoList").clearAllCheck();
    
        var currentMonth = moment().subtract("0", "month").format("YYYYMM01");    
        var twoAgoMonth  = moment().subtract("3", "month").format("YYYYMM01");           
    
        var voDsMap     = app.lookup("dmSearch");
        
        voDsMap.setValue("REG_BGNG_YMD"         , twoAgoMonth);           // 등록시작일자
        voDsMap.setValue("REG_END_YMD"          , vsToday);                          // 등록종료일자
        voDsMap.setValue("UNT_TASKWK_SE_CD"     , untTaskwkSeCd);                        // 단위업무구분코드
        voDsMap.setValue("UNT_TASKWK"           , untTaskwk);                        // 좌측상단 체크박스(단위업무)
        
    util.Control.redraw(app, "grpSearch");
}

/*
 * 인풋 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onIpb_MSNGR_IDClick(e){
    var ipb_MSNGR_ID = e.control;
    
    var vsSnsSeCDVal = app.lookup("cmb_SNS_SE_CD1").value;
    
    if (! ValueUtil.isNull(vsSnsSeCDVal)) return false;
    
    util.Msg.alert(app, "SNS구분 선택 후 아이디를 입력 바랍니다.", null, function(){
        
        util.Control.setFocus(app, "cmb_SNS_SE_CD1");
        
    }, "SNS구분");
        
        
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onTrprInfoListCellClick(e){
    var trprInfoList = e.control;

    if (sChkCd != 5){
        
        var grdList = app.lookup("trprInfoList");
        
        var rowIdx = e.rowIndex;
        
        var data = e.row.getRowData();
        var voDmParam = app.lookup("dmParam");
        
        voDmParam.reset();       // 식별대상 변경시 dataMap reset
        voDmParam.build(data);   // 선택한 식별대상으로 식별대상 변경
        voDmParam.setValue("NOW_TRPR_INFO_NO", util.Grid.getCellValue(app, "trprInfoList", "TRPR_INFO_NO", util.Grid.getIndex(app, "trprInfoList")));
//        voDmParam.setValue("PIC_UNT_TASKWK_SE_CD", untTaskwkSeCd);
        voDmParam.setValue("PIC_UNT_TASKWK_SE_CD", untTaskwk);
        
    }
}

/*
 * 데이트 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onDti_TRPR_BRTH_YMDClick(e){
    var dti_TRPR_BRTH_YMD = e.control;
    
    var sTrprBrthYmdVal    = dti_TRPR_BRTH_YMD.value;
    
    var iTrprBrthYmd = ValueUtil.fixNumber(sTrprBrthYmdVal);
    var iToday       = ValueUtil.fixNumber(vsToday);
    
    if (iToday < iTrprBrthYmd){
        var psTitle = "생년월일";
        var psMsgId = "오늘일자 이전으로 입력바랍니다.";
        util.Msg.alert(app, psMsgId, null, function(){
                        
            util.Control.reset(app, "dti_TRPR_BRTH_YMD");
            util.Control.setFocus(app, "dti_TRPR_BRTH_YMD");
        }, psTitle);
    }
}

/*
 * 데이트 인풋에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onDti_TRPR_BRTH_YMDBlur(e){
    var dti_TRPR_BRTH_YMD = e.control;
    
    var sTrprBrthYmdVal    = dti_TRPR_BRTH_YMD.value;
    
    var iTrprBrthYmd = ValueUtil.fixNumber(sTrprBrthYmdVal);
    var iToday       = ValueUtil.fixNumber(vsToday);
    
    if (iToday < iTrprBrthYmd){
        var psTitle = "생년월일";
        var psMsgId = "오늘일자 이전으로 입력바랍니다.";
        util.Msg.alert(app, psMsgId, null, function(){
                        
            util.Control.reset(app, "dti_TRPR_BRTH_YMD");
            util.Control.setFocus(app, "dti_TRPR_BRTH_YMD");
        }, psTitle);
    }    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
      
      search();
}

/*
 * 페이지 인덱서에서 selection-change 이벤트 발생 시 호출.
 * Page index를 선택하여 선택된 페이지가 변경된 후에 발생하는 이벤트.
 */
function onPix1SelectionChange(e){
    var pix1 = e.control;
    
//    console.log(pix1.currentPageIndex);
//    console.log(pix1.navigationType);
    
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onTrprInfoListRowCheck(e){
    var trprInfoList = e.control;
    
    var dsReturnTrprInfo = app.lookup("dsReturnTrprInfo");    
    var rowIndex   = trprInfoList.getSelectedRowIndex();
    var rowData    = trprInfoList.getRow(rowIndex).getRowData();
    
    dsReturnTrprInfo.insertRowData(rowIndex, true, rowData);    
    
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onTrprInfoListRowUncheck(e){
    var trprInfoList = e.control;
    
    var dsReturnTrprInfo = app.lookup("dsReturnTrprInfo");    
    var rowIndex   = trprInfoList.getSelectedRowIndex();
    var rowData    = trprInfoList.getRow(rowIndex).getRowData();
    
    dsReturnTrprInfo.realDeleteRow(rowIndex);    
}

/*
 * 그리드에서 header-check 이벤트 발생 시 호출.
 * Grid의 Header Checkbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onTrprInfoListHeaderCheck(e){
    var trprInfoList = e.control;
    
    var dsReturnTrprInfo = app.lookup("dsReturnTrprInfo");      
    var grdCheckIdxs = trprInfoList.getCheckRowIndices();
    
    for(var i = 0; i < grdCheckIdxs.length; i++){
        
        dsReturnTrprInfo.insertRowData(i, true, trprInfoList.getRow(i).getRowData());
    }    
}

/*
 * 그리드에서 header-uncheck 이벤트 발생 시 호출.
 * Grid의 Header Checkbox가 체크 해제되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onTrprInfoListHeaderUncheck(e){
    var trprInfoList = e.control;
    
    var dsReturnTrprInfo = app.lookup("dsReturnTrprInfo");      
    var grdCheckIdxs = trprInfoList.getCheckRowIndices();    
    
    for(var i = 0; i < grdCheckIdxs.length; i++){
//        var rowData    = trprInfoList.getRow(i).getRowData();
        
        dsReturnTrprInfo.realDeleteRow(i)
    }    
}
