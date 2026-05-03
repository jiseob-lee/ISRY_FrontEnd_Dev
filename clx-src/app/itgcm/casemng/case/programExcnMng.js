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
                
                // 데이터를 조회 후 피벗 그리는 함수 셋팅
                app.lookup("comfdProgramMng").setup();
                app.lookup("comGridTitle").rowCount = app.lookup("comfdProgramMng").getRowCount();
                
                util.Control.redraw(app, "comfdProgramMng");
                
                var vsDsprogramExcnMng = app.lookup("dsProgramExcnMng");
                
                if (ValueUtil.isNull(vsDsprogramExcnMng)) {
                    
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
    voDataMap.setValue("EXCN_BGNG_YMD", vsSysMonth + "01");       // 시작일자 ( 당월 1일)
    voDataMap.setValue("EXCN_END_YMD" , vsToday);                 // 종료일자
    
//     화면 구성시 필요한 데이터 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess) {
//
//        if (pbSuccess) {
//            
//            //app.lookup("cmb3").selectItem(0);
//            // 조회 버튼 클릭                       
//            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
//        }
//   });

    util.Control.redraw(app, "grpSearch");
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
}


/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsListUpdate(/* cpr.events.CDataEvent */ e){
    /** 
     * @type cpr.data.DataSet
     */
    var dsList = e.control;
    console.log(e.row.getRowData());
   
}


/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsList2Update(/* cpr.events.CDataEvent */ e){
    /** 
     * @type cpr.data.DataSet
     */
    var dsList2 = e.control;
    
    console.log(e.row.getRowData());
}

/*
 * 데이터셋에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue, updateRow
 */
function onDsProgramExcnMngUpdate(e) {
    var dsProgramExcnMng = e.control;
    
    console.log(e.row.getRowData());
    var rowData = e.row.getRowData();
    
    var voDsProgramExcnMng = app.lookup("dsProgramExcnMng");
    var voDataSetLen = voDsProgramExcnMng.getRowDataRanged().length;
    
        
    // 자원번호
    var vsResrceNoVal = rowData["RESRCE_NO"];
    // 프로그램번호
    var vsProgrmNoVal = rowData["PROGRM_NO"];
    // 강의일자
    var vsLctreYmd = rowData["LCTRE_YMD"];
    // 강의일련번호
    var vsLctreSnVal = rowData["LCTRE_SN"];
    // 강의실행시간
    var vsLctreHrVal = rowData["LCTRE_HR"];
    

     for (var rowIndex = 0; rowIndex < voDataSetLen; rowIndex++) {
         
         var voDataSetResrceNo = voDsProgramExcnMng.getValue(rowIndex, "RESRCE_NO");
         var voDataSetProgrmNo = voDsProgramExcnMng.getValue(rowIndex, "PROGRM_NO");
         var voDataSetLctreSn = voDsProgramExcnMng.getValue(rowIndex, "LCTRE_SN");
         var voDataSetLctreYmd = voDsProgramExcnMng.getValue(rowIndex, "LCTRE_YMD");
         var voDataSetLctreHr = voDsProgramExcnMng.getValue(rowIndex, "LCTRE_HR");
         
         if (voDataSetResrceNo == vsResrceNoVal && voDataSetProgrmNo == vsProgrmNoVal) {
             
             // 강의일련번호, 강의일자
             if (voDataSetLctreSn == vsLctreSnVal && voDataSetLctreYmd == vsLctreYmd) {
                 
//                 console.log("1변경강의일자=[" + vsLctreYmd + "], 데이터셋강의일자=[" + voDataSetLctreYmd + "], rowIndex=[" + rowIndex + "]");
                 voDsProgramExcnMng.setValue(rowIndex, "LCTRE_HR", vsLctreHrVal);
                 voDsProgramExcnMng.setRowState(rowIndex, cpr.data.tabledata.RowState.UPDATED);
//                 voDsProgramExcnMng.setRowStateAll(cpr.data.tabledata.RowState.UPDATED);                   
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
    
}
