/************************************************
 * @파일명 : CscAltmnt.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 4:18:43
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
// 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
var taskwkSeCd = ""

// menu url 호출시 넘어오는 app param(key 값에 따라 화면 컨트롤)
var paraCn = "";

var userId = ""
var instNo = ""

var searchKey = "";

// 등록, 상세, 수정 타입
var viewType = "";

// 초기값 분은 10분 단위
var startHour = "";
var startMinute = "";
var endHour = "";
var endMinute = "";

var selectedTabIndex = "";

// Tab 실별예약현황 그리드 선택 ROW INDEX
var selectedRow1 = 0;
var selectedRow2 = 0;

// 데이터 요청 타입
var subMissionType = "";

// 시스템 현재 날짜
var vsSysDate = "";

// 달력에서 선택한 날짜
var searchDate = "";

// 시간단위 표시를 위한 dsSet 컬럼 이름
var voColNameArray = [];


var popTitle = "";

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 입력 폼 초기화
 */
function fromViewReset(){
    
    
    //app.lookup("dsFrom").clear();
//    app.lookup("dsFrom").setRowStateAll(cpr.data.tabledata.RowState.EMPTIED); 
    
    app.lookup("cmb1").selectItem(0);
    //app.lookup("cmb2").selectItem(0);
    
    util.DataSet.setValue(app, "dsFrom", 0, "RSVT_YMD", searchDate);
    util.DataSet.setValue(app, "dsFrom", 0, "INST_NO", instNo);
    util.DataSet.setValue(app, "dsFrom", 0, "USER_ID", userId);
    util.DataSet.setValue(app, "dsFrom", 0, "TASKWK_SYS_SE_CD", taskwkSeCd);
    util.DataSet.setValue(app, "dsFrom", 0, "REG_YMD", vsSysDate);
    
    util.DataSet.setValue(app, "dsFrom", 0, "CSC_NM", util.DataMap.getValue(app, "dmDetail", "CSC_NM"));
    util.DataSet.setValue(app, "dsFrom", 0, "CSC_ESNTAL_NO", util.DataMap.getValue(app, "dmDetail", "CSC_ESNTAL_NO"));
    util.DataSet.setValue(app, "dsFrom", 0, "INDEX_SN", "");
    
    util.DataSet.setValue(app, "dsFrom", 0, "RM_CN", "");
    
    util.DataSet.setValue(app, "dsFrom", 0, "RSVT_BGNG_HR", "");
    util.DataSet.setValue(app, "dsFrom", 0, "RSVT_END_HR", "");
    util.DataSet.setValue(app, "dsFrom", 0, "DPCN_CHECK_START_TIME", "");
    
    util.DataMap.setValue(app, "dmSearchParam", "DPCN_CHECK_TYPE", "I");
    
    app.lookup("cmnTimeCombo1").startTime = "";
    app.lookup("cmnTimeCombo1").startMinute = "";
    
        
    app.lookup("cmnTimeCombo1").endTime = "";
    app.lookup("cmnTimeCombo1").endMinute = "";
    
    
    // 상담실 배정 등록 폼 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
    util.Control.redraw(app, "grpBoardDtl");
     
    
    app.lookup("dsFrom").setRowStateAll(cpr.data.tabledata.RowState.INSERTED); 
            
    viewType = "CREATE";
    setDtlCrud(viewType, taskwkSeCd);
}




/**
 * 선택된 Tab 체크 데이터 조회
 */
function callSubMissionTypeData(){
    
    //selectedGrpRowReset();
    
    
    // Tab 에 따라 조회 조건이 다르면 분기처리 데이터 조회
    // 조회 후 tab 에따라 화면 ui 구조가 상이할 경우 분기처리 화면 구성 필요.
    if(selectedTabIndex == 0){
        
//        app.lookup("dsCscSelectBoxList").clear();
//        app.lookup("dsCscAltmntPreconList").clear();
//        app.lookup("dsCscAltmntRsvtList").clear();
        
        subMissionType = "subAltmntPrecon";
        
        
    }else if(selectedTabIndex == 1){
        
        console.log("tabIndex - 1");
        
//        app.lookup("dsCscSelectBoxList").clear();
//        app.lookup("dsCscAltmntPreconList").clear();
//        app.lookup("dsCscAltmntRsvtList").clear();
        
        
        subMissionType = "subRsvtPrecon";
        
        
    }else if(selectedTabIndex == 2){
        
        subMissionType = "subDayRsvtPrecon";
        
    }else if(selectedTabIndex == 3){
        
        subMissionType = "subWeekly";
 
    }
    
    
    doList();
        

        
}


/**
 * 실별 예약현황 Tab 선택 그리드 row index 초기화
 */
function selectedGrpRowReset(){
    selectedRow1 = 0;
    selectedRow2 = 0;
}


/**
 * 선택된 상담실 Row 예약시간 조회 param
 */
function selectedCscRow(selectedRow){
    
    var voDsList = app.lookup("dsCscSelectBoxList");

    util.DataMap.setValue(app, "dmDetail", "INST_NO", voDsList.getValue(selectedRow, "INST_NO"));
    util.DataMap.setValue(app, "dmDetail", "USER_ID", voDsList.getValue(selectedRow, "USER_ID"));
    util.DataMap.setValue(app, "dmDetail", "TASKWK_SYS_SE_CD", voDsList.getValue(selectedRow, "TASKWK_SYS_SE_CD"));
    util.DataMap.setValue(app, "dmDetail", "CSC_ESNTAL_NO", voDsList.getValue(selectedRow, "CSC_ESNTAL_NO"));
    util.DataMap.setValue(app, "dmDetail", "CSC_NM", voDsList.getValue(selectedRow, "CSC_NM"));
    
    
}

/**
 * 선택된 상담실 예약 현황 리스트 Row 디테일 조회 param
 */
function selectedCscAltmntRow(selectedRow){
    
    var voDsList = app.lookup("dsCscAltmntRsvtList");

    util.DataMap.setValue(app, "dmDetail", "INST_NO", voDsList.getValue(selectedRow, "INST_NO"));
    util.DataMap.setValue(app, "dmDetail", "USER_ID", voDsList.getValue(selectedRow, "USER_ID"));
    util.DataMap.setValue(app, "dmDetail", "TASKWK_SYS_SE_CD", voDsList.getValue(selectedRow, "TASKWK_SYS_SE_CD"));
    util.DataMap.setValue(app, "dmDetail", "CSC_ESNTAL_NO", voDsList.getValue(selectedRow, "CSC_ESNTAL_NO"));
    util.DataMap.setValue(app, "dmDetail", "INDEX_SN", voDsList.getValue(selectedRow, "INDEX_SN"));
}


/**
 * 상세 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {
    
    //상세 조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
        
        // 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
        util.Control.redraw(app, "grpBoardDtl");
        
        util.DataSet.setValue(app, "dsFrom", 0, "DPCN_CHECK_START_TIME", util.DataSet.getValue(app, "dsFrom", 0, "RSVT_BGNG_HR"));
        
        viewType = "READ"
        setDtlCrud(viewType, taskwkSeCd);
        
    });
}


/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doSelectedList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, subMissionType, function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
                
                selectedCscAltmntRow(selectedRow2);
                
                
                fromViewReset();
                
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                
                if(viewType == "READ" || viewType == "UPDATE"){
                    
                    selectedCscAltmntRow(selectedRow2);
            
                    if(util.Grid.getRowCount(app, "grpList4") > 0){
                        
                        util.Grid.selectRow(app, "grpList4", selectedRow2);
                    }
                }
                
            }
            
            
            filterCscAltmntPreconDataSet();
            
                
        }
    });
}
    
  


/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    
    //조회 서브미션 호출
    util.Submit.send(app, subMissionType, function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            
            if(selectedTabIndex == 0){
                
                    filterCscAltmntPreconDataSet();
                
            }else if(selectedTabIndex == 1){
                
                if(util.Grid.getRowCount(app, "grpList3") > 0){
                    
                    util.Grid.selectRow(app, "grpList3", selectedRow1);
                    
                    subMissionType = "subSelectedRsvtPreconSearch";
                    
                    doSelectedList(psStatus);
                }
                
            }
            
            
            viewTypeCheckUiControl(psStatus);
                
        }
    });
}


/**
 * 화면 타입 등록, 상세, 수정, 삭제 에따라 화면 UI 재구성
 */
function viewTypeCheckUiControl(psStatus){
    
            
    if(viewType == "CREATE"){
        
        selectedCscRow(selectedRow1);

        fromViewReset();

    }else if(viewType == "READ"){
        
        
        selectedCscRow(selectedRow1);
        
        if(util.Grid.getRowCount(app, "grpList4") > 0){
            util.Grid.selectRow(app, "grpList4", selectedRow2);
        }

    }else if(viewType == "UPDATE"){
        

    }else if(viewType == "DELETE"){
        
        
        selectedCscRow(selectedRow1);
        selectedRow2 = 0;
        
        fromViewReset();
        callSubMissionTypeData();
        
    }
    
}


/**
 * 상담실별 예약 시간 필터링
 */
function filterCscAltmntPreconDataSet(){
    
    var cscList = app.lookup("dsCscSelectBoxList");
    var cscAltmntRsvtList = app.lookup("dsCscAltmntRsvtList");
    var cscAltmntPreconList = app.lookup("dsCscAltmntPreconList");
    
    
    var cscEsntalNo = "";
    var startTime = "";
    var endTime = "";
    
    voColNameArray = [];
    voColNameArray = cscAltmntPreconList.getColumnNames();
    
    for(var i = 0; i < cscAltmntRsvtList.getRowCount(); i ++ ){
        
        for(var j = 0; j < cscAltmntPreconList.getRowCount(); j ++ ){
            
            if(cscAltmntRsvtList.getValue(i, "CSC_ESNTAL_NO").toString() == cscAltmntPreconList.getValue(j, "CSC_ESNTAL_NO").toString()){
                
                cscEsntalNo = cscAltmntRsvtList.getValue(i, "CSC_ESNTAL_NO");
                startTime = cscAltmntRsvtList.getValue(i, "RSVT_BGNG_HR");
                endTime = cscAltmntRsvtList.getValue(i, "RSVT_END_HR");
                
                replaceCscAltmntPreconDataSet(cscEsntalNo, startTime, endTime);
                
            }
        }
    }
}


/**
 * 시간별 예약현황 활성 데이터 가공
 */
function replaceCscAltmntPreconDataSet(cscEsntalNo, startTime, endTime){
    
    var cscAltmntPreconList = app.lookup("dsCscAltmntPreconList");
    
    for(var i = 0; i < voColNameArray.length; i ++ ){
        
        for(var j = 0; j < cscAltmntPreconList.getRowCount(); j ++ ){
            
            if(cscAltmntPreconList.getValue(j, "CSC_ESNTAL_NO").toString() == cscEsntalNo){
                
                if( voColNameArray[i].toString() != "CSC_ESNTAL_NO" && voColNameArray[i].toString() != "CSC_NM"){
                
                    if(Number(voColNameArray[i].toString().substring(1, 5)) >=startTime && Number(voColNameArray[i].toString().substring(1, 5)) <=endTime ){
                        
                        
                        var chkStr = cscAltmntPreconList.getRow(j).getValue(voColNameArray[i]);
                        
                        cscAltmntPreconList.getRow(j).setValue(voColNameArray[i].toString(), "Y");
                        
                        
                        
                        if(chkStr.toString().substring(0, 1) == "S"){
                            
                            
                            
                        }else if(chkStr.toString().substring(0, 1) == "E"){
                         
                            var eEndTimeHourCheckValue = Number(chkStr.toString().substring(1, 3));
                            var eEndTimeMinCheckValue = Number(chkStr.toString().substring(3, 5));
                            
                            var eEndTimeCheckValue = Number(chkStr.toString().substring(1, 5));
                            
                            var originEndTimeColumnName = "C" + chkStr.toString().substring(1, 5);
                            var replaceEndTimeColumnName = "C" + eEndTimeCheckValue.toString();
                            
                            
                            if(eEndTimeMinCheckValue == 0){
                                replaceEndTimeColumnName = eEndTimeCheckValue-50;
                            }else{
                                replaceEndTimeColumnName = eEndTimeCheckValue-10;
                            }// end if
                            
                            
                            
                            console.log("eEndTimeMinCheckValue : " + eEndTimeMinCheckValue);
                            console.log("orign Endtime : " + originEndTimeColumnName);
                            console.log("replace Endtime : " + replaceEndTimeColumnName);
                            

                            if(voColNameArray[i] == originEndTimeColumnName){
                                
                                console.log("if orign Endtime : " + originEndTimeColumnName);
                                cscAltmntPreconList.getRow(j).setValue( originEndTimeColumnName, originEndTimeColumnName);
                            }// end if
                            
                            
                            if(voColNameArray[i] == replaceEndTimeColumnName){
                                console.log("if replace Endtime : " + replaceEndTimeColumnName);
                                cscAltmntPreconList.getRow(j).setValue( replaceEndTimeColumnName, "Y");
                            }// end if
                            
                            
                        }// end if
                        
                    }// end if
                    
                }// end if
                
            }// end if
            
        }// end for
        
    }// end for
    
   
    app.lookup("dsCscAltmntPreconList").commit();
    
}





/**
 * 데이터 저장
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}


/**
 * 예약시간 중복 체크
 */
function doRsvtHrDpcnCheck() {
    
    if(!validate()) return;
    if(!validateRsvtTime()) return;
    
    // 예약시간 중복 체크 서브미션 호출
    util.Submit.send(app, "subDpcn", function(pbSuccess) {
        if (pbSuccess) {
            
            // 예약시간 중복 여부
            var dmDpcnYn = "";
            
            
            dmDpcnYn = util.DataMap.getValue(app, "dmDpcnYn", "DPCN_YN");
            
            if(dmDpcnYn == "Y"){
                util.Msg.alert(app, "이미 예약되어있는 시간 입니다.");
                return false;
            }else if(dmDpcnYn == "N"){
                doSave();
            }
            
            
        }
    });
}



/**
 * 필수 입력사항 체크
 */
function validate() {
    
        
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.FreeForm.isModified(app, "grpBoardDtl", "MSG")) return false;
    
    // 그룹 내 컬럼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;
    
    
    
    return true;
}

/**
 * 사용시간 입력사항 체크
 */
function validateRsvtTime(){
    
    // 시간 09시 이전 20시 이상 선택시 밸리데이션 체크 > 후 데이터셋에 데이터 set
    
    var startHour = app.lookup("cmnTimeCombo1").startTime;
    var startMinute = app.lookup("cmnTimeCombo1").startMinute;
    
    var endHour = app.lookup("cmnTimeCombo1").endTime;
    var endMinute = app.lookup("cmnTimeCombo1").endMinute;
    
    
    
    if(startHour == "" || startMinute == "" || endHour == "" || endMinute == ""){
        util.Msg.alert(app, "사용시간을 선택해주세요.");
        return false;
    }
    
    
    
    if(Number(startHour) < 9 || Number(startHour) > 20){
        
        util.Msg.alert(app, "사용 시작 시간은 오전 09시 00분 부터 오후 20시 50분 까지만 선택 하실 수 있습니다.");
        return false;
        
    }
    
    
    if(Number(endHour) < 9 || Number(endHour) > 21){
        
        
        util.Msg.alert(app, "사용 종료 시간은 오전 09시 00분 부터 오후 21시 00분 까지만 선택 하실 수 있습니다.");
        return false;
    }
    
    
    if(Number(endHour) == 21){
            
        if(Number(endMinute) > 0){
            
            util.Msg.alert(app, "21시 종료분 사용 시작 시간은 오전 09시 00분 부터 오후 21시 00분 까지만 선택 하실 수 있습니다.");
            return false;
    
        }
        
    }
    
    
    util.DataSet.setValue(app, "dsFrom", 0, "RSVT_BGNG_HR", startHour+startMinute);
    util.DataSet.setValue(app, "dsFrom", 0, "RSVT_END_HR", endHour+endMinute);
    
    return true;
    
}




/*
 * 입력폼 시간 셋팅 바인딩안됨.
 */
function setRsvtTime(){
    
    
    startHour = util.DataSet.getValue(app, "dsFrom", 0, "RSVT_BGNG_HR").toString().substring(0,2);
    startMinute = util.DataSet.getValue(app, "dsFrom", 0, "RSVT_BGNG_HR").toString().substring(2,4);
    
    
    app.lookup("cmnTimeCombo1").startTime = startHour;
    app.lookup("cmnTimeCombo1").startMinute = startMinute;
    
    
    endHour = util.DataSet.getValue(app, "dsFrom", 0, "RSVT_END_HR").toString().substring(0,2);
    endMinute = util.DataSet.getValue(app, "dsFrom", 0, "RSVT_END_HR").toString().substring(2,4);
        
    
    app.lookup("cmnTimeCombo1").endTime = endHour;
    app.lookup("cmnTimeCombo1").endMinute = endMinute;
    
        
}



function setDtlTaskwkSeView() {
    
    // test code
    //taskwkSeCd = "U04";
    
    var tabItem = app.lookup("tab2").getTabItems();
    
    var taskwkSeNm = "";
    
    //청소년상담복지센터(CYS-NET : U02), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    if(taskwkSeCd == "U02"){
        
        taskwkSeNm = "상담실 ";
        
    }else if(taskwkSeCd == "U04"){
        
        taskwkSeNm = "쉼터 ";
    }
    
    
    popTitle = taskwkSeNm + "목록";
        
    app.lookup("btn1").text = taskwkSeNm + "등록/수정";
    
    app.lookup("btn1").text = taskwkSeNm + "등록/수정";
    app.lookup("btnSave").text = taskwkSeNm + "배정 등록";
    app.lookup("btnUpdate").text = taskwkSeNm + "배정 수정";
    app.lookup("btnDelete").text = taskwkSeNm + "배정 삭제";
    
    app.lookup("opt83").text = taskwkSeNm;
    app.lookup("cmb2").fieldLabel = taskwkSeNm;
    
    tabItem[0].text = taskwkSeNm + "배정 현황";
    
    app.lookup("grpList1").header.getColumn(0).text = taskwkSeNm;
    app.lookup("grpList3").header.getColumn(1).text = taskwkSeNm;
    app.lookup("grpList5").header.getColumn(0).text = taskwkSeNm;
    app.lookup("grpList7").header.getColumn(0).text = taskwkSeNm;
    app.lookup("grpList9").header.getColumn(0).text = taskwkSeNm;
        
    
}
            
            

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} type 게시글 상세 조회 타입
 */
function setDtlCrud(type, taskwkSeCd) {
    
    if (type == "CREATE") {
        
        // 등록
        
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnSave"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    } else if (type == "READ") {
        
        // 상세
        
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
        // 시간 데이터 셋팅(바인딩 안됨.)
        setRsvtTime();
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
    } else if (type == "UPDATE") {
        
        // 수정
        
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
    }
    
}




/**
 * 상담실 목록 팝업 호출
 */
function openCscListPopup(type) {
    
    var voRowData = null;
    
    
    
    var initValue = {
        taskwkSeCd: taskwkSeCd,
        userId: userId,
        instNo: instNo
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/schdlrsvtmng/cscaltmnt/CscListPop", popTitle, 940, 560, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            // 상담실 목록 > 상담실 등록 저장한 경우  > 팝업 닫을시 상담실 select box 재조회
            
            if(returnValue == "save"){
                viewType = "CREATE";
                setDtlCrud(viewType, taskwkSeCd);
                
                selectedTabIndex = app.lookup("tab2").getSelectedTabItem().itemIndex;
                
                callSubMissionTypeData();
            }
            
        }
        
        
    }, initValue);
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    
    var paraCn = app.getAppProperty("PARA_CN");
    console.log("paraCn", paraCn);
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 서버 년월일 기본값 적용(현재년도)
            vsSysDate = util.DataMap.getValue(app, "dmInitInfo", "SYS_DATE");
            searchDate = vsSysDate;
            
            // 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
            // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
            taskwkSeCd = util.DataMap.getValue(app, "dmInitInfo", "TASKWK_SYS_SE_CD");
            
            if (taskwkSeCd == null || taskwkSeCd == "") {
                
                taskwkSeCd = "";
            }
            
            // 사용자 아이디
            userId = util.DataMap.getValue(app, "dmInitInfo", "USER_ID");
            
            // 기관번호
            instNo = util.DataMap.getValue(app, "dmInitInfo", "INST_NO");
            
            
            // 데이터 조회 현재년도 데이터맵 셋팅
            util.DataMap.setValue(app, "dmSearchParam", "SEARCH_DATE", searchDate);
            util.DataMap.setValue(app, "dmSearchParam", "DPCN_CHECK_TYPE", "I");
            
            // 사용시간 초기값 셋팅 
            // 예약일자 기본값 적용(현재년도)
            var insertRowData = {
                RSVT_YMD: vsSysDate,
                INST_NO: instNo,
                USER_ID: userId,
                TASKWK_SYS_SE_CD: taskwkSeCd,
                REG_YMD: vsSysDate
            }
            
            app.lookup("dsFrom").addRowData(insertRowData);
            
            viewType = "CREATE";
            setDtlCrud(viewType, taskwkSeCd);
            
            setDtlTaskwkSeView();
            
            selectedTabIndex = app.lookup("tab2").getSelectedTabItem().itemIndex;
            
            callSubMissionTypeData();
            
            
        }
    });
    
}

/*
 * "상담실 등록/수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    openCscListPopup();
    
}
            
/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab2SelectionChange(e) {
    var tab2 = e.control;
    selectedTabIndex = tab2.getSelectedTabItem().itemIndex;
    
    callSubMissionTypeData();
}

/*
 * 입력폼 예약 시간 중복 체크
 * "상담실 배정 등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // 예약시간 중복 체크 
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        
        doRsvtHrDpcnCheck();
        
    });
    
}

/*
 * 입력폼 상담실
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 상담실을 변경 선택한 경우 Tab menu 컨텐츠 컨트롤
 */
function onCmb2SelectionChange(e){
    
    //상담실을 변경 선택한 경우 Tab menu 컨텐츠 컨트롤
    
    var cmb2 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if(vaNewSelection.length == 0) return false;
    
    var selectedLabel = vaNewSelection[0].label;
    
    util.DataSet.setValue(app, "dsFrom", 0, "CSC_NM", selectedLabel);
    
    selectedRow1 = vaNewSelection[0].row.getIndex();
    
    selectedCscRow(selectedRow1);
        
    fromViewReset(); 
    
    callSubMissionTypeData();
    
    
}

/*
 * 입력폼 예약자
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if(vaNewSelection.length == 0) return false;
    
    var selectedLabel = vaNewSelection[0].label;
     
    util.DataSet.setValue(app, "dsFrom", 0, "RSVCTM", selectedLabel);
    
}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCal1DateClick(e){
    var cal1 = e.control;
    
    var cal = app.lookup("cal1");
    
    searchDate = moment(e.date).format("YYYYMMDD");
    
    
    util.DataMap.setValue(app, "dmSearchParam", "SEARCH_DATE", searchDate);
    
    selectedGrpRowReset();
    
    fromViewReset();
    
    callSubMissionTypeData();
    
}



/*
 * 실별 예약 현황 Tab 선택 상담실 상세 그리드 ROW 선택 수정폼 VIEW
 * "상담실 배정 수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    util.DataMap.setValue(app, "dmSearchParam", "DPCN_CHECK_TYPE", "U");
    viewType = "UPDATE";
    setDtlCrud(viewType, taskwkSeCd);
}

/*
 * "수정 취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    viewType = "READ";
    setDtlCrud(viewType, taskwkSeCd);
}

/*
 * "상담실 배정 삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        util.DataSet.deleteRow(app, "dsFrom", 0);
    
        viewType = "DELETE";
        
        console.log(app.lookup("dsFrom").getRowDataRanged());
        
        doSave();
    });
    
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrpList3RowDblclick(e){
    var grpList3 = e.control;
    
    // 그리드에 선택한 row 조회키 추출
    selectedRow1 = util.Grid.getIndex(app, "grpList3");
    
    
    selectedCscRow(selectedRow1);
    
    fromViewReset();
    
    callSubMissionTypeData();
    
    doSelectedList();  
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrpList4RowDblclick(e){
    var grpList4 = e.control;
    
    // 그리드에 선택한 row 조회키 추출
    selectedRow2 = util.Grid.getIndex(app, "grpList4");
    
    selectedCscAltmntRow(selectedRow2);
    
    doDetail();
    
}
