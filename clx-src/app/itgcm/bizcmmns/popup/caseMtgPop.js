/************************************************
 * @파일명 : caseMtgPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 9. 13. 오후 3:08:32
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();

var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)
var vsCurrentMonth = moment().subtract(0, "months").format("MM");      // 올해월(MM)
var vsCurrentDay   = moment().subtract(0, "months").format("DD");      // 오늘일자(DD)
var vsHour         = moment().format("HHmm");                          // 현재시간(HH:mm)

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

var msCrudType    = "READ"; 

var iCaseMtgCnt        = 0;
var iCaseMtgAtdrnCnt   = 0;
var iCaseMtgPicCnt     = 0;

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
        
        var rowCnt = app.lookup("dsCaseMtg").getRowCount(); //사례회의
        if (rowCnt <= 0){ // 사례회의등록이 1건도 없는 경우
            app.lookup("grdCaseMtgDetail").enabled = true;
        }else{
            
//            app.lookup("grdCaseMtg").selectRows((rowCnt-1));
//            var vcGrdList = app.lookup("grdCaseMtg");
//            // 마지막로우
//            var pnRowIndex = ( vcGrdList.getRowCount() - 1);
//            // 현재 로우
//        //    var pnRowIndex = util.Grid.getIndex(app, "grdCaseMtg");
//            
//            var sCaseMtgNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MTG_NO"   , pnRowIndex);
//            var sCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , pnRowIndex);
//            var sCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex);
//            
//            if (sCaseMtgNo != null && sCaseMngNo != null && sCaseMngOdrno != null){
//                
//                app.lookup("dmSearch").setValue("CASE_MTG_NO"   , sCaseMtgNo);
//                app.lookup("dmSearch").setValue("CASE_MNG_NO"   , sCaseMngNo);
//                app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", sCaseMngOdrno);
//                
//                util.Submit.send(app, "subCaseMtgAtdrnList", function(){
//                    
//                    app.lookup("cmnsinglefileupload_ATFINO").getFiles();
//                });
//                util.Submit.send(app, "subCaseMtgPicList"  , function(){
//                    
//                    app.lookup("cmnsinglefileupload_ATFINO").getFiles();
//                });
//                  util.Control.setVisible(app, true,   ["btnUpdate"]);
//                  util.Control.setReadOnly(app, false, ["grp27","grp31"]);
//            }              
        }
        
        if(pbSuccess) {
            
            app.lookup("cmnsinglefileupload_ATFINO").getFiles();
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
        iCaseMtgCnt        = app.lookup("dsCaseMtg").getRowCount();
        iCaseMtgAtdrnCnt   = app.lookup("dsCaseMtgAtdrn").getRowCount();
        iCaseMtgPicCnt     = app.lookup("dsCaseMtgPic").getRowCount();
    });
    fn_setDtlCrud("READ");
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            
            util.Msg.alert(app, "INF-M000", "사례회의정보가 저장 되었습니다.");
            // 재조회
            doList("save");
            
            app.lookup("dsCaseMtgAtdrn").clear();
            app.lookup("dsCaseMtgPic").clear();
            
            app.lookup("grp27").redraw();
            app.lookup("grp31").redraw();
            
            
            // 저장 및 재조회 완료 후 조회상태 변경
            fn_setDtlCrud("READ");            
            
        } else {
            util.Msg.alert(app, "INF-M000", "사례회의정보가 저장 되지 않았습니다.", null, "미선택");
        }            
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {

    if (psType == "READ") {
        
        msCrudType = "READ";
        //20221211_강화영매니저요청:저장 후 텝을 그대로 유지
        //util.Tab.setSelectedTabItemById(app, "tabContents", "1");
        
        util.Control.setReadOnly(app, true,  ["grdCaseMtgDetail","grp27","grp31", "grdCaseMtgAtdrn", "grdCaseMtgPic"]);         
        util.Control.setVisible(app,  false, ["btnSave", "btnUpdate",   "btnRestore"]);       // 저장, 수정, 취소

    } else {
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            util.Control.setReadOnly(app, false, ["grdCaseMtgDetail","grp27","grp31"]);
//            util.Control.setVisible(app,  true,  ["btnSave",   "btnList",   "btnClose"]);       // 저장, 목록, 닫기
//            util.Control.setVisible(app,  false, ["btnUpdate", "btnDelete", "btnRestore"]);     // 수정, 삭제, 취소
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setReadOnly(app, false, ["grdCaseMtgDetail","grp27","grp31", "grdCaseMtgAtdrn", "grdCaseMtgPic"]);
//            util.Control.setVisible(app,  true,  ["btnSave",   "btnRestore"]);                          // 저장, 취소
//            util.Control.setVisible(app,  false, ["btnUpdate", "btnDelete", "btnList", "btnClose"]);    // 수정, 삭제, 목록, 닫기
            util.Control.setVisible(app,  true, ["btnSave", "btnRestore", "btnClose"]);    // 저장, 취소, 닫기
            util.Control.setVisible(app,  false, ["btnUpdate"]);    // 수정
            
        }
        
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setReadOnly(app, true,  ["sipb_RCPT_INST_NO", "ipb_RCPT_INST_NM"]);
    }
    
    util.Control.redraw(app, "grpData");
}

/** 현재일이후 선택 체크
 * @param {String} dateVal 입력날짜
 */
function isTodayChk(dateVal){
    
    var inputDateVal = ValueUtil.fixNumber(dateVal);
    var today        = vsToday;
    
    var isTodayVal = today - inputDateVal;
    
    return isTodayVal;
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
//    fn_setDtlCrud("READ");
//    app.lookup("dsTrprInfo").addRow(); // 대상자정보 신규row 생성
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
   
    app.lookup("dsTrprInfo").addRow(); // 대상자정보 신규row 생성    
    
    var voInitValue = app.getHostProperty("initValue");
    
    if(! ValueUtil.isNull(voInitValue)){
        var voDataSet = app.lookup("dsTrprInfo");
        var voDataMap = app.lookup("dmSearch");
        
        // 호출페이지 대상자정보
        voDataSet.setValue(0, "TRPR_INFO_NO"    , voInitValue["TRPR_INFO_NO"]);
        voDataSet.setValue(0, "TRPR_NM"         , voInitValue["TRPR_NM"]);
        voDataSet.setValue(0, "RRNO"            , voInitValue["RRNO_ENCPT"]);
        voDataSet.setValue(0, "TRPR_BRTH_YMD"   , voInitValue["TRPR_BRTH_YMD"]);
        voDataSet.setValue(0, "SXDC_SE_CD"      , voInitValue["SXDC_SE_CD"]);
        voDataSet.setValue(0, "TRPR_TELNO"      , voInitValue["TRPR_TELNO"]);
        voDataSet.setValue(0, "MBL_TELNO"       , voInitValue["MBL_TELNO"]);
        voDataSet.setValue(0, "EML_ADDR"        , voInitValue["EML_ADDR"]);
        voDataSet.setValue(0, "PST_ADDR"        , voInitValue["PST_ADDR"]);
        voDataSet.setValue(0, "DADDR"           , voInitValue["DADDR"]);
        
        // 조회정보
        voDataMap.setValue("CASE_MNG_NO"      , voInitValue["CASE_MNG_NO"]);           // 사례관리번호
        voDataMap.setValue("CASE_MNG_ODRNO"   , voInitValue["CASE_MNG_ODRNO"]);        // 사례관리차수
        
        var sCaseMngNo    = voDataMap.getValue("CASE_MNG_NO");
        var sCaseMngOdrno = voDataMap.getValue("CASE_MNG_ODRNO");
        
        if (sCaseMngNo == "" &&  sCaseMngOdrno == "" || sCaseMngNo == null && sCaseMngOdrno == null){
            
            var psTitle = "사례회의";
            var psMsgId = "조회할 사례관리번호, 사례관리차수가 없습니다.";
            util.Msg.alert(app, psMsgId, null, function(){
                util.Control.setReadOnly(app, true, "grpData");
            }, psTitle);
            util.Control.redraw(app, "grpData");
        }else{
            
            // 사례회의 조회
            doList();
        }
    }    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_ATDRN_NMClick(e){
    var sipb_ATDRN_NM = e.control;
    
    /* 2023-01-19 감리증적 다중선택으로 변경*/ 
    var appid       = "app/itgcms/syscmmn/popup/WorkerMulti";
    var headerTitle = "회의참석자 검색";
    var width       = 1140;
    var height      = 760;
    
    var unitCode    = untTaskwk;
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : unitCode};
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var vcGrdList     = app.lookup("grdCaseMtgAtdrn");
            var pnRowIndex    = vcGrdList.getSelectedRowIndex();
            
//            console.log(voReturnVal.getRowDataRanged());
            
        var rowIdx = 0;
        voReturnVal.getRowDataRanged().forEach(function(item, idx) {
            
            if(idx == 0){
                rowIdx = pnRowIndex;
            }
            if(idx > 0){
                vcGrdList.insertRow(rowIdx, false);
                
                var pnRowIndex1     = util.Grid.getIndex(app, "grdCaseMtg");
                
                var vsCaseMtgNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MTG_NO"   , pnRowIndex1);
                var vsCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , pnRowIndex1);
                var vsCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex1);
                
                var pnRowIndex2 = util.Grid.getIndex(app, "grdCaseMtgAtdrn");
                util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "CASE_MTG_NO"   , vsCaseMtgNo   , rowIdx);
                util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "CASE_MNG_NO"   , vsCaseMngNo   , rowIdx);
                util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "CASE_MNG_ODRNO", vsCaseMngOdrno, rowIdx);                
//                util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATND_BGNG_HR"  , (ValueUtil.fixNumber(vsHour) + 100), rowIdx);                
            }
            
            util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATDRN_NM", item["FLNM"]     , rowIdx);
            util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATDRN_NO", item["MEMBER_NO"], rowIdx);
            
            rowIdx += 1;
        });            
            util.Control.redraw(app, "grdCaseMtgAtdrn");
        }
    }, initValue);      
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_ATDRN_NMClear(e){
    var sipb_ATDRN_NM = e.control;
    
    var vcGrdList     = app.lookup("grdCaseMtgAtdrn");
    var pnRowIndex = vcGrdList.getSelectedRowIndex();    
    
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATDRN_NM", null , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATDRN_NO", null , pnRowIndex);
    
    util.Control.redraw(app, "grdCaseMtgAtdrn");    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_PIC_NMClick(e){
    var sipb_PIC_NM = e.control;
    
    /* 2023-01-19 감리증적 다중선택으로 변경*/ 
    var appid       = "app/itgcms/syscmmn/popup/WorkerMulti";
    var headerTitle = "회의담당자 검색";
    var width       = 1140;
    var height      = 760;
    
    var unitCode    = untTaskwk;
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : unitCode};
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var vcGrdList     = app.lookup("grdCaseMtgPic");
            var pnRowIndex    = vcGrdList.getSelectedRowIndex();
            
        var rowIdx = 0;
        voReturnVal.getRowDataRanged().forEach(function(item, idx) {
            
            if(idx == 0){
                rowIdx = pnRowIndex;
            }
            if(idx > 0){
                vcGrdList.insertRow(rowIdx, false);
                
                var pnRowIndex1     = util.Grid.getIndex(app, "grdCaseMtg");
                
                var vsCaseMtgNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MTG_NO"   , pnRowIndex1);
                var vsCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , pnRowIndex1);
                var vsCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex1);
                
                var pnRowIndex2 = util.Grid.getIndex(app, "grdCaseMtgPic");
                util.Grid.setCellValue(app, "grdCaseMtgPic", "CASE_MTG_NO"   , vsCaseMtgNo   , rowIdx);
                util.Grid.setCellValue(app, "grdCaseMtgPic", "CASE_MNG_NO"   , vsCaseMngNo   , rowIdx);
                util.Grid.setCellValue(app, "grdCaseMtgPic", "CASE_MNG_ODRNO", vsCaseMngOdrno, rowIdx);                
            }
            
            util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_NM"     , item["FLNM"]     , rowIdx);
            util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_NO"     , item["MEMBER_NO"], rowIdx);
            util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_INST_NM", item["INST_NM"]  , rowIdx);
            util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_INST_NO", item["INST_NO"]  , rowIdx);
            
            rowIdx += 1;
        });            
            util.Control.redraw(app, "grdCaseMtgPic");
        }
    }, initValue); 
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_PIC_NMClear(e){
    var sipb_PIC_NM = e.control;
    
    var vcGrdList     = app.lookup("grdCaseMtgPic");
    var pnRowIndex = vcGrdList.getSelectedRowIndex();
    
    util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_NM"     , null    , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_NO"     , null    , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_INST_NM", null    , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtgPic", "PIC_INST_NO", null    , pnRowIndex);
    
    util.Control.redraw(app, "grdCaseMtgPic");    
}

/*
 * "재조회" 버튼(btnReSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReSelectClick(e){
    var btnReSelect = e.control;
    
    app.lookup("dsCaseMtg").clear();
    app.lookup("dsCaseMtgAtdrn").clear();
    app.lookup("dsCaseMtgPic").clear();
    
    doList();
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;
    
    // 호출화면에서 사례대상자 정보 넘기지 않을경우 유효성체크
    var pnRowIndex     = util.Grid.getIndex(app, "grdCaseMtg");
    var vsCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO", pnRowIndex);
    var vsCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex);
    if (vsCaseMngNo == "" && vsCaseMngOdrno == "") {
        util.Msg.alert(app, "사례대상자 정보가 없습니다.\n사례대상자정보를 확인  후 다시 등록 바랍니다.", null, function(){}, "사례대상자정보");
        return false;   
    }
    // 사례회의 유효성 체크
//    if (! util.validate(app, "dti_MTG_PRNMNT_YMD1")) return false; 
    if (! util.validate(app, "dti_MTG_HDMT_YMD2")) return false; 
    if (! util.validate(app, "ipb_PLACE_NM")) return false; 
    if (! util.validate(app, "ipb_MTG_CN")) return false;
    
    var voDsCaseMtg = app.lookup("dsCaseMtg");
    // 사례회의 예정일시, 개최일시 확인 ()
    var insertArr = voDsCaseMtg.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    var updateArr = voDsCaseMtg.getRowStatedIndices(cpr.data.tabledata.RowState.UPDATED );
    
    var boChK1 = true;
    for (var idx = 0; idx < insertArr.length; idx++){
        var sMtgPrnmntYmd = voDsCaseMtg.getRowData(insertArr[idx]).MTG_PRNMNT_YMD;
        var sMtgHdmtYmd   = voDsCaseMtg.getRowData(insertArr[idx]).MTG_HDMT_YMD;
        
        if (! ValueUtil.isNull(sMtgHdmtYmd)){
            if(isTodayChk(sMtgHdmtYmd) < 0){
                util.Msg.alert(app, "회의개최일자가 현재일 이후로 입력되었습니다.\n개최일자를 확인 바랍니다.", null, function(){
                    util.Control.setFocus(app, "dti_MTG_HDMT_YMD2");
                }, "회의개최일자");
                boChK1 = false;
//                return false;
                break;
            }
        }
        if (! ValueUtil.isNull(sMtgPrnmntYmd)){
            if(isTodayChk(sMtgPrnmntYmd) > 0){
                util.Msg.alert(app, "회의예정일자가 현재일 이전으로 입력되었습니다.\n예정일자를 확인/수정 바랍니다.", null, function(){
                    util.Control.setFocus(app, "dti_TRPR_BRTH_YMD");
                }, "회의예정일자");
                boChK1 = false;                
//                return false;
                break;
            }
        }
    }
    
    for (var idx = 0; idx < updateArr.length; idx++){
        var sMtgPrnmntYmd = voDsCaseMtg.getRowData(updateArr[idx]).MTG_PRNMNT_YMD;
        var sMtgHdmtYmd   = voDsCaseMtg.getRowData(updateArr[idx]).MTG_HDMT_YMD;        
       
        if (! ValueUtil.isNull(sMtgHdmtYmd)){
            if(isTodayChk(sMtgHdmtYmd) < 0){
                util.Msg.alert(app, "회의개최일자가 현재일 이후로 입력되었습니다.\n개최일자를 확인 바랍니다.", null, function(){
                    util.Control.setFocus(app, "dti_MTG_HDMT_YMD2");
                }, "회의예정일자");
                return false;
                break;
            }
        }
        if (! ValueUtil.isNull(sMtgPrnmntYmd)){
            if(isTodayChk(sMtgPrnmntYmd) > 0){
                util.Msg.alert(app, "회의예정일자가 현재일 이전으로 입력되었습니다.\n예정일자를 확인/수정 바랍니다.", null, function(){
                    util.Control.setFocus(app, "dti_TRPR_BRTH_YMD");
                }, "회의개최일시");
                return false;
                break;
            }  
        }
    }
    
    // 사례회의참석자 유효성 체크
    var voDsCaseMtgAtdrn    = app.lookup("dsCaseMtgAtdrn");
    var iAtdrnRowCnt = voDsCaseMtgAtdrn.getRowCount();
    if (iAtdrnRowCnt > 0){
        
        for(var idx = 0; idx < iAtdrnRowCnt; idx++){
            var vcAtdrnNo = voDsCaseMtgAtdrn.getRow(idx).getValue("ATDRN_NO");

            if (vcAtdrnNo == null || vcAtdrnNo == "") {
                var psTitle = "참석자정보";
                var psMsgId = "참석자가 선택되지 않았습니다.\n참석자를 조회하여 선택 하시기 바랍니다.";
                
                util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
                return false;
            }
        }
        var voDataSet1    = app.lookup("dsCaseMtgAtdrn");
        var voAtdrnNo     = voDataSet1.getColumnData("ATDRN_NO");
        for (var i = 0; i < voAtdrnNo.length; i++){
            var dupChkCnt = 0;
            for (var j = 0; j < voAtdrnNo.length; j++){
                
                if (voAtdrnNo[i] == voAtdrnNo[j]) dupChkCnt ++;
            }
            if (dupChkCnt > 1) {
                break;
            }
        }
        if (dupChkCnt > 1){
            var psMsgId = "동일한 회의참석자가 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
            var psTitle = "회의참석자 성명";
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
            return false;         
        }
    }

    // 사례회의담당자 유효성 체크
    if (! util.validate(app, "grdCaseMtgPic")) return false; // 회의록작성여부    
    var voDsCaseMtgPic      = app.lookup("dsCaseMtgPic");
    var pnRowIndex2         = util.Grid.getIndex(app, "grdCaseMtgPic");
    var vcPicNo             = util.Grid.getCellValue(app, "grdCaseMtgPic", "PIC_NO", pnRowIndex2);
    
    var iPicRowCnt = voDsCaseMtgPic.getRowCount();
    if (iPicRowCnt > 0){
        
        for(var idx = 0; idx < iAtdrnRowCnt; idx++){
            var vcAtdrnNo = voDsCaseMtgAtdrn.getRow(idx).getValue("ATDRN_NO");

            if (vcAtdrnNo == null || vcAtdrnNo == "") {
                var psTitle = "담당자정보";
                var psMsgId = "담당자가 선택되지 않았습니다.\n담당자를 조회하여 선택 하시기 바랍니다.";
                
                util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
                return false;
            }
            
            var voDataSet2    = app.lookup("dsCaseMtgPic");
            var voPicNo       = voDataSet2.getColumnData("PIC_NO");
            
            for (var i = 0; i < voPicNo.length; i++){
                var dupChkCnt = 0;
                for (var j = 0; j < voPicNo.length; j++){
                    
                    if (voPicNo[i] == voPicNo[j]) dupChkCnt ++;
                }
                if (dupChkCnt > 1) {
                    break;
                }
                }
            if (dupChkCnt > 1){
                var psMsgId = "동일한 담당자가 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
                var psTitle = "회의담당자 성명";
                util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
                return false;          
            }             
        }   
    }
    
    /* 저장*/
    if(boChK1 == true){
        util.Msg.confirm(app, "사례회의 정보를 저장 하시겠습니까?", null, function(){
            var vcFileUpload = app.lookup("cmnsinglefileupload_ATFINO");
            vcFileUpload.send(doSave);        
            
        }, function(){
            
        }, "사례회의 저장");
    }
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick2(e){
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
    util.Control.setFocus(app, "ipb_MTG_CN");
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick2(e){
    var btnRestore = e.control;

    app.lookup("dsCaseMtg").clear();
    app.lookup("dsCaseMtgAtdrn").clear();
    app.lookup("dsCaseMtgPic").clear();
    
    doList();
    fn_setDtlCrud("READ");    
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
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid4Save(e){
    var comBtnGrid4 = e.control;
    
    var insertState = app.lookup("dsCaseMtgAtdrn").getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    var voDataSet   = app.lookup("dsCaseMtgAtdrn");
    
    if (insertState == ""){
        var psTitle = "사례담당자";
        var psMsgId = "입력된 사례담당자 정보가 없습니다.\n확인 후 다시 저장 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            
        }, psTitle);
        return false;
    }       
    
    // 사례회의참석자 유효성 체크
    if (! util.validate(app, "grdCaseMtgPic")) return false; // 회의록작성여부
    var voDsCaseMtgAtdrn    = app.lookup("dsCaseMtgAtdrn");
    var pnRowIndex1         = util.Grid.getIndex(app, "grdCaseMtgAtdrn");
    var vcAtdrnNo           = util.Grid.getCellValue(app, "grdCaseMtgAtdrn", "ATDRN_NO", pnRowIndex1);
    
    if (vcAtdrnNo == null && vcAtdrnNo == "" && vcAtdrnNo.length < 0 && pnRowIndex1 < 0) {
        var psTitle = "참석자정보";
        var psMsgId = "참석자가 선택되지 않았습니다.\n참석자를 조회하여 선택 하시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        return false;
    }else {
        var voDataSet1    = app.lookup("dsCaseMtgAtdrn");
        var voAtdrnNo       = voDataSet1.getColumnData("ATDRN_NO");
        
        for (var i = 0; i < voAtdrnNo.length; i++){
            var dupChkCnt = 0;
            for (var j = 0; j < voAtdrnNo.length; j++){
                
                if (voAtdrnNo[i] == voAtdrnNo[j]) dupChkCnt ++;
            }
            if (dupChkCnt > 1) {
                break;
            }
        }
        if (dupChkCnt > 1){
            var psMsgId = "동일한 회의참석자가 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
            var psTitle = "회의참석자 성명";
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
            return false;         
        }           
    }
    doSave();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid4Insert(e){
    var comBtnGrid4 = e.control;
    
    var pnRowIndex1     = util.Grid.getIndex(app, "grdCaseMtg");
    
    var vsCaseMtgNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MTG_NO"   , pnRowIndex1);
    var vsCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , pnRowIndex1);
    var vsCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex1);
    
    var pnRowIndex2 = util.Grid.getIndex(app, "grdCaseMtgAtdrn");
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "CASE_MTG_NO"   , vsCaseMtgNo   , pnRowIndex2);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "CASE_MNG_NO"   , vsCaseMngNo   , pnRowIndex2);
    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "CASE_MNG_ODRNO", vsCaseMngOdrno, pnRowIndex2);
//    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATND_BGNG_HR"  , vsHour,         pnRowIndex2);
//    util.Grid.setCellValue(app, "grdCaseMtgAtdrn", "ATND_END_HR" , (ValueUtil.fixNumber(vsHour) + 100), pnRowIndex2);      
    
    fn_setDtlCrud("UPDATE");
        
    util.Control.redraw(app, "grdCaseMtgAtdrn");
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdCaseMtgCellClick(e){
    var grdCaseMtg = e.control;
    
    app.lookup("dmSearch").reset();
    
    var vcGrdList = app.lookup("grdCaseMtg");
    
    var pnRowIndex = util.Grid.getIndex(app, "grdCaseMtg");
    
    var sCaseMtgNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MTG_NO"   , pnRowIndex);
    var sCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , pnRowIndex);
    var sCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex);
    
    if(sCaseMtgNo == ''){
        util.Control.setReadOnly(app, true, ["grp27","grp31"]);
        app.lookup("dsCaseMtgAtdrn").clear();
        app.lookup("dsCaseMtgPic").clear();
        
        app.lookup("comGridTitle6").rowCount = 0;
        app.lookup("comGridTitle7").rowCount = 0;
        app.lookup("grp27").redraw();
        app.lookup("grp31").redraw();        
    }
    
    if (sCaseMtgNo != '' && sCaseMngNo != '' && sCaseMngOdrno != ''){
        
        app.lookup("dmSearch").setValue("CASE_MTG_NO"   , sCaseMtgNo);
        app.lookup("dmSearch").setValue("CASE_MNG_NO"   , sCaseMngNo);
        app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", sCaseMngOdrno);
        
        util.Submit.send(app, "subCaseMtgAtdrnList", function(){
            
            app.lookup("cmnsinglefileupload_ATFINO").getFiles();
        });
        util.Submit.send(app, "subCaseMtgPicList"  , function(){
            
            app.lookup("cmnsinglefileupload_ATFINO").getFiles();
        });
//          util.Control.setVisible(app, true,   ["btnSave", "btnUpdate", "btnRestore"]);
          util.Control.setVisible(app, true,   ["btnUpdate"]);
          util.Control.setReadOnly(app, false, ["grp27","grp31"]);
    }
    
    util.Control.redraw(app, "tabContents");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid5Insert(e){
    var comBtnGrid5 = e.control;
    
    var pnRowIndex1     = util.Grid.getIndex(app, "grdCaseMtg");
    
    var vsCaseMtgNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MTG_NO"   , pnRowIndex1);
    var vsCaseMngNo    = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , pnRowIndex1);
    var vsCaseMngOdrno = util.Grid.getCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", pnRowIndex1);
    
    var pnRowIndex2 = util.Grid.getIndex(app, "grdCaseMtgPic");
    util.Grid.setCellValue(app, "grdCaseMtgPic", "CASE_MTG_NO"   , vsCaseMtgNo   , pnRowIndex2);
    util.Grid.setCellValue(app, "grdCaseMtgPic", "CASE_MNG_NO"   , vsCaseMngNo   , pnRowIndex2);
    util.Grid.setCellValue(app, "grdCaseMtgPic", "CASE_MNG_ODRNO", vsCaseMngOdrno, pnRowIndex2);
    
    console.log(app.lookup("dsCaseMtgPic").getRowDataRanged());
    
    fn_setDtlCrud("UPDATE");    
    
    util.Control.redraw(app, "grdCaseMtgPic");    
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid5Save(e){
    var comBtnGrid5 = e.control;
    
    // 사례회의담당자 유효성 체크
    var voDsCaseMtgPic      = app.lookup("dsCaseMtgPic");
    var pnRowIndex2         = util.Grid.getIndex(app, "grdCaseMtgPic");
    var vcPicNo             = util.Grid.getCellValue(app, "grdCaseMtgPic", "PIC_NO", pnRowIndex2);
    
    if (vcPicNo == null && vcPicNo == "" && vcPicNo.length < 0 && pnRowIndex2 < 0) {
        var psTitle = "담당자정보";
        var psMsgId = "담당자가 선택되지 않았습니다.\n담당자를 조회하여 선택 하시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        return false;
    }else{
        var voDataSet2    = app.lookup("dsCaseMtgPic");
        var voPicNo       = voDataSet2.getColumnData("PIC_NO");
        
        for (var i = 0; i < voPicNo.length; i++){
            var dupChkCnt = 0;
            for (var j = 0; j < voPicNo.length; j++){
                
                if (voPicNo[i] == voPicNo[j]) dupChkCnt ++;
            }
            if (dupChkCnt > 1) {
                break;
            }
        }
        if (dupChkCnt > 1){
            var psMsgId = "동일한 담당자가 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
            var psTitle = "회의담당자 성명";
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
            return false;          
        }        
    } 
    doSave();    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert3(e){
    var comBtnGrid1 = e.control;
    
    fn_setDtlCrud("UPDATE");  
    util.Control.setReadOnly(app, true, ["grp27","grp31"]);
    
    var sCaseMngNo    = app.lookup("dmSearch").getValue("CASE_MNG_NO");
    var sCaseMngOdrno = app.lookup("dmSearch").getValue("CASE_MNG_ODRNO");
    
    var pnRowIndex = util.Grid.getIndex(app, "grdCaseMtg");
    
    util.Grid.setCellValue(app, "grdCaseMtg", "CASE_MNG_NO"   , sCaseMngNo   , pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtg", "CASE_MNG_ODRNO", sCaseMngOdrno, pnRowIndex);
    util.Grid.setCellValue(app, "grdCaseMtg", "ATFINO", "");
    util.Grid.setCellValue(app, "grdCaseMtg", "ATFINO_NM", "");

    util.Control.setVisible(app, true, ["btnSave"]);
    
    util.Tab.setSelectedTabItemById(app, "tabContents", "1");
    
    app.lookup("cmnsinglefileupload_ATFINO").getFiles(); // 파일이름 리셋
    app.lookup("grdCaseMtgDetail").redraw();
    
    util.Msg.alert(app, "아래 사례회의 정보를 입력바랍니다.(* 필수입력)", null, function(){
        util.Control.setFocus(app, "dti_MTG_HDMT_YMD2");
    }, "사례회의 정보");
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid1Restore(e){
    var comBtnGrid1 = e.control;
    
    fn_setDtlCrud("READ");      
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid1Save(e){
    var comBtnGrid1 = e.control;
    
    var insertState = app.lookup("dsCaseMtg").getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    var voDataSet   = app.lookup("dsCaseMtg");
    
    if (insertState == ""){
        var psTitle = "사례회의";
        var psMsgId = "입력된 사례회의 정보가 없습니다.\n확인 후 다시 저장 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            
        }, psTitle);
        return false;
    }    
    
    // 유효성체크
//    if (! util.validate(app, "dti_MTG_PRNMNT_YMD1")) return false; 
    if (! util.validate(app, "dti_MTG_HDMT_YMD2")) return false; 
    if (! util.validate(app, "ipb_PLACE_NM")) return false; 
    if (! util.validate(app, "ipb_MTG_CN")) return false;
    
    var vcGrdList = app.lookup("grdCaseMtg");
    var rowIndex  = vcGrdList.getSelectedRowIndex();
    var rowData   = vcGrdList.getRow(rowIndex).getRowData();
    
    var voDataSet = app.lookup("dsCaseMtg");
    
    if (rowData == null) {
        util.Msg.alert(app, "입력된 데이터가 없습니다.", null, function(){}, "사례회의");
        return false;
    }
    
    util.Msg.confirm(app, "사례회의 정보를 저장 하시겠습니까?", null, function(){
        
        var vcFileUpload = app.lookup("cmnsinglefileupload_ATFINO");
        vcFileUpload.send(doSave);        
            
    }, function(){
        
    }, "사례회의 저장");
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid5Restore(e){
    var comBtnGrid5 = e.control;
    
//    fn_setDtlCrud("READ");     
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid4Restore(e){
    var comBtnGrid4 = e.control;
    
//    fn_setDtlCrud("READ");     
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid4Delete(e){
    var comBtnGrid4 = e.control;
    
    fn_setDtlCrud("UPDATE");      
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid5Delete(e){
    var comBtnGrid5 = e.control;
    
    fn_setDtlCrud("UPDATE");      
}


