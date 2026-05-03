/************************************************
 * @파일명 : TrlInspRsvtMngDaily.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 8:23:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

// 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
// 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
var taskwkSeCd = "";

var searchKey = "";

var searchDate = "";


//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                // 선택 날짜에 조회된 리스트 겟 수가 0개 이상이면
                // 첫번째 리스트에 TRL_INSP_RSVT_MNG_NO / 심리검사예약관리번호 추출
                // 해당 리스트에 심리검사 그룹 데이터 조회 
                if(util.Grid.getRowCount(app, "grdList2") > 0){
                    util.Grid.selectRow(app, "grdList2", 0);
                }
                   
            }
        }
    });
}


/**
 * 심리검사목록 row 별 심리검사 항목 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doTrlInspList(psStatus){
    
    
    //조회 서브미션 호출
    util.Submit.send(app, "subTrlInspList", function(pbSuccess){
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




//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    // 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
    // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    taskwkSeCd = voInitValue["taskwkSeCd"];
    
    // 상세일 경우(READ) 조회 key
    searchKey = voInitValue["searchKey"];
    
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            
            // 서버 년월일 기본값 적용(현재년도)
            // 최초 서버 연월일로 리스트 조회
            searchDate = util.DataMap.getValue(app, "dmSearchParam", "searchDate");
            console.log("searchDate : "  +searchDate);
            
            // 현재날짜 기준 조회  
            doList();
        }
    });
    
    

}

/*
 * 캘린더에서 date-click 이벤트 발생 시 호출.
 * Calendar의 날짜를 클릭 했을때 발생하는 이벤트.
 */
function onCal2DateClick(e){
    var cal2 = e.control;
    
    var cal = app.lookup("cal2");
    
    searchDate = moment(e.date).format("YYYYMMDD");
    
//    console.log(searchDate);
    
    util.DataMap.setValue(app, "dmSearchParam", "searchDate", searchDate);
    
    doList();
//    console.log(cal.getSelectedItems());
//    console.log(moment(e.date).format("YYYYMMDD"));
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdList2SelectionChange2(e){
    var grdList2 = e.control;
    
    // 그리드에 선택한 row 심리검사예약관리번호 추출 전달
    var voDsList = app.lookup("dsList");
    var vnRowIdx = util.Grid.getIndex(app, "grdList2");
    
    
    var searchKey = app.lookup("dsList").getValue(vnRowIdx, "TRL_INSP_RSVT_MNG_NO");
    console.log(searchKey);
    util.DataMap.setValue(app, "dmDetail", "TRL_INSP_RSVT_MNG_NO", searchKey);
    
    doTrlInspList();
    
}
