/************************************************
 * @파일명 : programExcnMng.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 8. 5. 오후 3:36:11
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value;   // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)  
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)          
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

//=================================================================================
// [Function]
//================================================================================= 
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        
    // 2022-08-30 추가 ( String 숫자로 변형 ) - 합계행 숫자 sum     
    var voDataSet = app.lookup("dsProgramExcnMng");
    var vcRowCnt  = voDataSet.getRowCount();
    
        for (var i = 0; i < vcRowCnt; i++){
        
        var sLctreHr = Number(voDataSet.getValue(i, "LCTRE_HR"));               
        voDataSet.setValue(i, "LCTRE_HR", sLctreHr)
    }        

        if (pbSuccess) {
            if (psStatus == "save") {
                
                
                // 데이터를 조회 후 피벗 그리는 함수 셋팅
                app.lookup("comfdProgramMng").setup();
                app.lookup("comGridTitle").rowCount = app.lookup("comfdProgramMng").getRowCount();
                
                util.Control.redraw(app, "comfdProgramMng");
                var vsDsprogramExcnMng = app.lookup("dsProgramExcnMng");
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                
                
                var voDsProgramExcnMng = app.lookup("dsProgramExcnMng");

                // 데이터를 조회 후 피벗 그리는 함수 셋팅
                app.lookup("comfdProgramMng").setup();
                app.lookup("comGridTitle").rowCount = app.lookup("comfdProgramMng").getRowCount();
               
                util.Control.redraw(app, "comfdProgramMng");
                
                if (ValueUtil.isNull(voDsProgramExcnMng)) {
                    
                    util.Msg.notify(app, "INF-M000", "조회 할 자료가 없습니다!");
                } else {
                    
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
        }
        
    });
}

/**
 * 상세 데이터 저장
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
            
            doList();
            
        } else {
            util.Msg.alert(app, "INF-M000", "저장 실패!",null, "미선택");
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
    
//    app.lookup("comfdProgramMng").setup();
//    app.lookup("comGridTitle").rowCount = app.lookup("comfdProgramMng").getRowCount();

    var voDataMap = app.lookup("dmSearch");
    // 제공일자 
    voDataMap.setValue("EXCN_BGNG_YMD", vsSysMonth + "01");       // 프로그램 시작일자 ( 당월 1일)
    voDataMap.setValue("EXCN_END_YMD" , vsToday);               // 프로그램 종료일자
    
    util.Control.redraw(app, "grpSearch");
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
}

/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsProgramExcnMngUpdate(e) {
    var dsProgramExcnMng = e.control;
    
    var rowData = e.row.getRowData();
    
    var voDsProgramExcnMng = app.lookup("dsProgramExcnMng");  
    var voDataSetLen = voDsProgramExcnMng.getRowDataRanged().length;
    
    var vsResrceNoVal = rowData["RESRCE_NO"];     // 자원번호
    var vsProgrmNoVal = rowData["PROGRM_NO"];     // 프로그램번호
    var vsLctreYmd    = rowData["LCTRE_YMD"];     // 강의일자
    var vsLctreSnVal  = rowData["LCTRE_SN"];      // 강의일련번호
    var vsLctreHrVal  = rowData["LCTRE_HR"];      // 강의실행시간
    
//    console.log(rowData);
//    console.log(e.row.getIndex());
//    console.log(rowData["ROWINDEX"]);
//    console.log(voDataSetLen);
//    console.log(voDsProgramExcnMng.getRowData(e.row.getIndex()));
//    console.log(voDsProgramExcnMng.getRowDataRanged());

     for (var rowIndex = 0; rowIndex < voDataSetLen; rowIndex++) {
         
         var voDataSetResrceNo = voDsProgramExcnMng.getValue(rowIndex, "RESRCE_NO");
         var voDataSetProgrmNo = voDsProgramExcnMng.getValue(rowIndex, "PROGRM_NO");
         var voDataSetLctreSn = voDsProgramExcnMng.getValue(rowIndex, "LCTRE_SN");
         var voDataSetLctreYmd = voDsProgramExcnMng.getValue(rowIndex, "LCTRE_YMD");
         var voDataSetLctreHr = voDsProgramExcnMng.getValue(rowIndex, "LCTRE_HR");
         
         if (voDataSetResrceNo == vsResrceNoVal && voDataSetProgrmNo == vsProgrmNoVal) {
             
             // 강의일련번호, 강의일자
             if (voDataSetLctreSn == vsLctreSnVal && voDataSetLctreYmd == vsLctreYmd) {
                 
                 voDsProgramExcnMng.setValue(rowIndex, "LCTRE_HR", vsLctreHrVal);
                 voDsProgramExcnMng.setValue(rowIndex, "LCTRE_YMD", vsLctreYmd);
                 voDsProgramExcnMng.setRowState(rowIndex, cpr.data.tabledata.RowState.UPDATED);
                 break;
             }
         }
     }
}
    

/*
 * "선택행 일괄적용" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    var paramVal = app.lookup("nbe1").value;
    app.lookup("comfdProgramMng").setSelectRowBatchData(paramVal);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    doList();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var voDsSaveDataSet = app.lookup("dsSaveProgramExcnMng");
    var voDsDataSet = app.lookup("dsProgramExcnMng");
    
    var rowSataeCnt = voDsDataSet.getRowStatedCount(cpr.data.tabledata.RowState.UPDATED);
    
    if (rowSataeCnt > 0) {
        
        doSave();
        
    } else {
        
        util.Msg.alert(app, "변경된 프로그램 시간이 없습니다.", null, function() {}, "프로그램 일별 시간");
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    var voDataMap = app.lookup("dmSearch");
    voDataMap.clear();
    
    voDataMap.setValue("EXCN_BGNG_YMD", vsSysMonth + "01");       // 프로그램 시작일자 ( 당월 1일)
    voDataMap.setValue("EXCN_END_YMD" , vsToday);        // 프로그램 종료일자
    
    var voDataSet = app.lookup("dsProgramExcnMng");
    voDataSet.clear();
    
    util.Control.redraw(app, "grpSearch");    
    util.Control.redraw(app, "grpData");    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput_PROGRM_TTL_NMSearch(e){
    var comSearchInput_PROGRM_TTL_NM = e.control;
    
        var voInitValue = {"PROGRM_BGNG_YMD" : "",
                           "PROGRM_END_YMD"  : ""};
        
        /* 프로그램*/
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/progrmInqPop", "프로그램 검색", 1200, 650, function(e){

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                
                util.DataMap.setValue(app, "dmSearch", "RESRCE_NO"       , voReturnVal["RESRCE_NO"]);       /* 자원번호*/
                util.DataMap.setValue(app, "dmSearch", "PROGRM_NO"       , voReturnVal["PROGRM_NO"]);       /* 프로그램번호*/
                util.DataMap.setValue(app, "dmSearch", "PROGRM_TTL_NM"   , voReturnVal["PROGRM_TTL_NM"]);   /* 프로그램제목명*/
//                util.DataMap.setValue(app, "dmSearch", "PROGRM_BGNG_YMD" , voReturnVal["PROGRM_BGNG_YMD"]); /* 프로그램시작일자*/
//                util.DataMap.setValue(app, "dmSearch", "PROGRM_END_YMD"  , voReturnVal["PROGRM_END_YMD"]);  /* 프로그램종료일자*/
                
                util.Control.redraw(app, "grpSearch");
            }
        }, voInitValue);      
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput_RSFR_INST_NMSearch(e){
    var comSearchInput_RSFR_INST_NM = e.control;
    
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관조회 조회", 1200, 600, function(e) {
//
//        var dialog = e.control;
//        var voReturnVal = dialog.returnValue;
//
//        if(!ValueUtil.isNull(voReturnVal)){
//            var dmSearch = app.lookup("dmSearch");
//
//            dmSearch.setValue("RSFR_INST_NO", voReturnVal.getValue("INST_NO"));   //담당기관번호
//            dmSearch.setValue("RSFR_INST_NM", voReturnVal.getValue("INST_NM"));   //담당기관명
//            util.Control.redraw(app, "grpSearch");
//        }
//    });
    
    var detailUrl      = "app/itgcms/syscmmn/popup/ResrceOrganizationView";
    var detailTitle    = "자원제공주체 조회"; //자원에서 기관조회 팝업 오픈시 타이틀 변경
    var vsInstTypeSeCd  = "";              // 기관유형구분
    var vsInstNm        = app.lookup("dmSearch").getValue("RSFR_INST_NM");    // 자원제공주체명
    var voInitValue     = {"INST_TYPE_SE_CD" : vsInstTypeSeCd
                          ,"INST_NM"         : vsInstNm };
                          

    util.Dialog.open(app, detailUrl, detailTitle, 1200, 600, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");            

            dmSearch.setValue("RSFR_INST_NO", voReturnVal.getValue("INST_NO"));   //담당기관번호
            dmSearch.setValue("RSFR_INST_NM", voReturnVal.getValue("INST_NM"));   //담당기관명
            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);   
                 
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput_SRVC_EXCN_BIZ_NMSearch(e){
    var comSearchInput_SRVC_EXCN_BIZ_NM = e.control;
    
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "서비스실행사업 검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");

            dmSearch.setValue("SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]);   /* 서비스실행사업번호*/
            dmSearch.setValue("SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]);   /* 서비스실행사업명*/
            util.Control.redraw(app, "grpSearch");
        }
    });     
}
