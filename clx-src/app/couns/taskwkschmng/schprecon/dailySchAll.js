/************************************************
 * @파일명 : counsWorkDayscheduleDemo.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 5. 16. 오후 4:17:35
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vaOutReachCol = ["T1_WORK_TYPE", "T2_WORK_TYPE"]; // 아웃리치 시간별 컬럼
var vaOutReachVal = ["A", "B", "C"] // 아웃리치 상담구분
//var vaOutReachVal = ["f", "i", "t", "c"] // 아웃리치 상담구분
//=================================================================================
// [Function]
//================================================================================= 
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

                // 통합 인원수 설정
                setTotalCount();
            
                // 사이버 상담, 모바일 상담, 아웃리치 상담 컨테츠 컨텐츠 생성   
                drawCounsWorkTime();
                
            }
        }
    });
}
// 상담일정 동적 프리폼 생성
function drawCounsWorkTime() {
    
    // 조회된 시간에 따라 로우 구성
    var voDsTime = app.lookup("dsTime");
    var vcGrpCouns = app.lookup("grpCounsWorks");
    
    // 기본 그룹 초기화
    var vaRows = vcGrpCouns.getLayout().getRows();
    if (vaRows.length > 2) {
        var vaDelRowIdxs = [];
        vaRows.forEach(function(each,idx){
            if(idx > 1){
                vaDelRowIdxs.push(idx);
            }
        });       
        vcGrpCouns.getLayout().removeRows(vaDelRowIdxs);
        vcGrpCouns.getLayout().insertRows(["25px"]); // 초기 로우 한개 생성
    }
    
    if (voDsTime.getRowCount() == 0) return false;
    
    var vaDsTimeDatas = voDsTime.getRowDataRanged();
    
    vaDsTimeDatas.forEach(function(rowData, idx) {
        
        // 프리폼 행추가(기본으로 2개의 행이 존재하기 때문에 첫번재 행은 추가하지 않습니다.)
        if (idx != 0){
            vcGrpCouns.getLayout().insertRows(["25px", "25px"]);
        } else {
            vcGrpCouns.getLayout().insertRows(["25px"]);
        }
        
        var vsStratTime = rowData["START_TIME"];
        var vsEndTime = rowData["END_TIME"];
        var vnTimeCode = rowData["TIME_CODE"];
        
        // 시간 값에 할당할 아웃풋을 생성합니다.
        var vcOptTime = new cpr.controls.Output();
        vcOptTime.value = vsStratTime + " ~ " + vsEndTime;
        vcOptTime.userData("TIME_CODE", vnTimeCode);
        vcOptTime.style.css({
            "text-align": "center"
        });
        
        // 생성된 시간 아웃풋 컨트롤을 그룹에 넣어줍니다.
        vcGrpCouns.addChild(vcOptTime, {
            "colIndex": 0,
            "rowIndex": idx * 2 + 2, // 헤더 로우 +2
            "colSpan": 1,
            "rowSpan": 2
        });
        
        // 사이버 상담 업무시간과 매칭시킬 key값을 파라미터로 전달합니다.
        var vcGrpCyber = createGrpCounsWorkTime("Cyber", vnTimeCode);
        
        if (vcGrpCyber) {
            // 생성된 담당자 그룹을 부모 그룹에 넣어줍니다.
            vcGrpCouns.addChild(vcGrpCyber, {
                "colIndex": 1,
                "rowIndex": idx * 2 + 2,
                "colSpan": 1,
                "rowSpan": 2
            });
        }
        
        // 모바일 관련 삭제
        // 모바일 상담 업무시간과 매칭시킬 key값을 파라미터로 전달합니다.
        /*
         * var vcGrpMobile = createGrpCounsWorkTime("Mobile", vnTimeCode);
         * 
         * if (vcGrpMobile) {
         *     // 생성된 담당자 그룹을 부모 그룹에 넣어줍니다.
         *     vcGrpCouns.addChild(vcGrpMobile, {
         *         "colIndex": 2,
         *         "rowIndex": idx * 2 + 2,
         *         "colSpan": 1,
         *         "rowSpan": 2
         *     });
         * }A
         */
        
        console.log("=================================================================");
        // 모바일 관련 수정
        // 사이버 아웃리치 상담 업무시간과 매칭시킬 key값을 파라미터로 전달합니다.
        for (var i = 0; i < vaOutReachCol.length; i++) {
            for (var j = 0; j < vaOutReachVal.length; j++) {
                console.log(i+" vnTimeCode : ", vnTimeCode);
                console.log(j+" vaOutReachCol[i] : ", vaOutReachCol[i]);
                console.log("vaOutReachVal[j] : ", vaOutReachVal[j]);
                
                var vcGrpOutReach = createGrpCounsWorkTime("OutReach", vnTimeCode, vaOutReachCol[i], vaOutReachVal[j]);
                if (vcGrpOutReach) {
                console.log("vcGrpOutReach 333333333333333333333333333333333333333333333333333333333 ");
                    // 생성된 담당자 그룹을 부모 그룹에 넣어줍니다.                  
                    vcGrpCouns.addChild(vcGrpOutReach, {
                        "colIndex": j + 2,
                        "rowIndex": idx * 2 + i + 2
                    });
                }
            }
        }
        
    });
    
    // 헤더 행을 제외하고 Auto Height 적용
    vcGrpCouns.getLayout().getRows().forEach(function(rows, idx) {
        if (idx > 1) {
            vcGrpCouns.getLayout().setRowAutoSizing(idx, true);
        }
    });
}

/**
 * 담당자 그룹을 생성합니다.
 * @param {"Cyber" | "Mobile" | "OutReach"} psSetType
 * @param {String} pnTimeCode 상담시간에 대한 key 값
 * @param {"T1_WORK_TYPE" | "T2_WORK_TYPE} psWorkTypeColNm? 사이버 아웃리치 상담업무 컬럼명
 * @param {"f" | "i" | "t" | "c"} psWorkTypeVal? 사이버 아웃리치 상담업무 컬럼값
 * @return {cpr.controls.Container} 상담자명 그룹
 */
function createGrpCounsWorkTime(psSetType, pnTimeCode, psWorkTypeColNm, psWorkTypeVal) {
    
    var voDsCounsTime;
    var vaFindRows;
    var vnHeight = 58;
    
    if (psSetType == "Cyber") { // 사이버 상담, 모바일 상담
        voDsCounsTime = app.lookup("dsCyberTime");
        
        // 상담시간 key값(TIME_CODE)과 매칭되는 로우를 찾습니다.
        vaFindRows = voDsCounsTime.findAllRow("TIME_CODE == '" + pnTimeCode + "'");
        console.log("Cyber : ", vaFindRows);
    } else if (psSetType == "Mobile") { // 모바일
        voDsCounsTime = app.lookup("dsMobileTime");
        
        // 상담시간 key값(IDX)과  업무구분으로 매칭되는 로우를 찾습니다.
        vaFindRows = voDsCounsTime.findAllRow("TIME_CODE == '" + pnTimeCode + "'");
        console.log("Mobile : ", vaFindRows);
        
    } else { // 아웃리치
        
        vnHeight = 25;
        voDsCounsTime = app.lookup("dsOutReachTime");
        
//        console.log("dsOutReachTime 1111 : ", voDsCounsTime);
        console.log("pnTimeCode : ", pnTimeCode);
        console.log("psWorkTypeColNm : ", psWorkTypeColNm);
        console.log("psWorkTypeVal : ", psWorkTypeVal);
//        vaFindRows = voDsCounsTime.findAllRow("TIME_CODE == '" + pnTimeCode + "' &&" + psWorkTypeColNm + "=='" + psWorkTypeVal + "'");
        vaFindRows = voDsCounsTime.findAllRow("TIME_CODE == '" + pnTimeCode + "' &&" + psWorkTypeColNm + "=='" + psWorkTypeVal + "'");
        console.log("dsOutReachTime : ", vaFindRows);
    }
    
    // 상담사명을 담을 flow 레이아웃 그룹 생성
    var vcGrpFlow = new cpr.controls.Container("");
    var voFlowLayout = new cpr.controls.layouts.FlowLayout();
    voFlowLayout.scrollable = false;
    voFlowLayout.horizontalSpacing = 0;
    vcGrpFlow.setLayout(voFlowLayout);
    
//    console.log("vaFindRows.length = " + vaFindRows.length);
    
//    console.log(vaFindRows);
    if  (vaFindRows == null) {
        return vcGrpFlow;
    }
        
    if (vaFindRows.length == 0) {
        return vcGrpFlow;
    }
    if (psSetType == "OutReach") {
        console.log("vcGrpFlow : 1111111 ...");
    }
    (function(container) {
        
        vaFindRows.forEach(function(row) { // row 객체로 반복문
            var vsInsDate = row.getValue("INS_DATE"); // 기준날짜
            var vsCounsNm = row.getValue("CONS_NAME");
            var vsHoliStatus = row.getValue("HOLI_STATUS");
            
//            if (vsCounsNm == null || vsCounsNm == "") return;
            
            if (vsHoliStatus == "승인") { // 휴가자일경우            
                var vcGrpHoli = new cpr.controls.Container("grpHoli");
                var voFormLayout = new cpr.controls.layouts.FormLayout();
                voFormLayout.scrollable = false;
                voFormLayout.horizontalSpacing = "0px";
                voFormLayout.verticalSpacing = "0px";
                voFormLayout.setColumns(["40px", "20px", "10px"]);
                voFormLayout.setColumnAutoSizing(0, true);
                voFormLayout.setColumnAutoSizing(1, true);
                voFormLayout.setColumnAutoSizing(2, true);
                voFormLayout.setRows(["1fr"]);
                vcGrpHoli.setLayout(voFormLayout);
                (function(subContainer) {
                    var optNm = new cpr.controls.Output("optNm");
                    optNm.value = vsCounsNm + "(";
                    optNm.style.css({
                        "padding-right": "0px",
                        "text-align": "right"
                    });
                    subContainer.addChild(optNm, {
                        "colIndex": 0,
                        "rowIndex": 0
                    });
                    var optHoliType = new cpr.controls.Output("optHoliType");
//                    optHoliType.value = "휴가";
                    optHoliType.value = row.getValue("HOLI_TYPE");
                    optHoliType.style.css({
                        "color": "#ff0000",
                        "padding-left": "0px",
                        "padding-right": "0px"
                    });
                    subContainer.addChild(optHoliType, {
                        "colIndex": 1,
                        "rowIndex": 0
                    });
                    var optSub = new cpr.controls.Output("optSub");
                    optSub.value = ")";
                    optSub.style.css({
                        "padding-left": "0px"
                    });
                    subContainer.addChild(optSub, {
                        "colIndex": 2,
                        "rowIndex": 0
                    });
                })(vcGrpHoli);
                container.addChild(vcGrpHoli, {
                    "autoSize": "width",
                    "width": "40px",
                    "height": vnHeight + "px"
                });
                
            } else { // 근무자일경우
                var vcOptCouns = new cpr.controls.Output("");
                vcOptCouns.value = vsCounsNm;
                container.addChild(vcOptCouns, {
                    "autoSize": "width",
                    "width": "40px",
                    "height": vnHeight + "px"
                });
            }
        });
        
    })(vcGrpFlow);
    
    if (psSetType == "OutReach") {
        console.log("vcGrpFlow : 2222222222222222222222222222222222222222222222 ...", vcGrpFlow);
    }
    return vcGrpFlow;
}

/**
 * 상담 총 인원 출력 아웃풋 생성
 * @param {Number} psWorkCode? 상담업무 구분 코드
 * @param {cpr.data.DataSet} poDataSet? 조회할 데이터 셋
 */
function setTotalCount() {
    // 통합인원수 카운트를 위한 데이터 셋 생성
    var voDsTotal = app.lookup("dsTotal");
    
    voDsTotal.clearData();
    
    app.lookup("dsCyberTime").copyToDataSet(voDsTotal);
    // 모바일 관련 삭제
    app.lookup("dsMobileTime").copyToDataSet(voDsTotal);
    app.lookup("dsOutReachTime").copyToDataSet(voDsTotal);
    
    // 상담사 ID를 기준으로 구분
//    var vnTotalCount = voDsTotal.getUnfilteredDistinctValues("CONS_ID").length;
    var aa = 0;
    var vnTotalCount = voDsTotal.getUnfilteredDistinctValues("CONS_ID", function(rowData) {
        aa++;
//        console.log(aa+".CONS_ID : "+rowData.getValue("CONS_ID")+"   "+rowData.getValue("CONS_NAME"));
        return rowData.getValue("CONS_ID") != ""
    }).length;
    aa = 1000;
    var vnHoliCount = voDsTotal.getUnfilteredDistinctValues("CONS_ID", function(rowData) {
        aa++;
//        console.log(aa+".CONS_ID : "+rowData.getValue("CONS_ID")+"   "+rowData.getValue("CONS_NAME")+"   "+rowData.getValue("HOLI_STATUS"));
        return rowData.getValue("HOLI_STATUS") == "승인"
    }).length;
    
    var vnWorkCount = vnTotalCount - vnHoliCount;
    app.lookup("optTotal").value = "· 전체  :  " + vnTotalCount + "명   · 근무  :  " + vnWorkCount + "명   · 휴가  :  " + vnHoliCount + "명";
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    app.lookup("dmSearch").setValue("WORKYMD", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");
    
    // 임시로 load 이벤트에서 처리함 추후 데이터를 조회해오는 success 콜백에서 처리해야함
    var dsOutReachTime = app.lookup("dsOutReachTime");
    dsOutReachTime.clearData();

    var dsTime = app.lookup("dsTime");
    dsTime.clearData();
    
    var dsCyberTime = app.lookup("dsCyberTime");
    dsCyberTime.clearData();
    
    // 모바일 관련 삭제
    var dsMobileTime = app.lookup("dsMobileTime");
    dsMobileTime.clearData();
    
    // 통합 인원수 설정
    setTotalCount();
    
    // 사이버 상담, 모바일 상담, 아웃리치 상담 컨테츠 컨텐츠 생성   
    drawCounsWorkTime();
  
  doList();
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    app.lookup("dsTime").clearData();
    app.lookup("dsCyberTime").clearData();
    // 모바일 관련 삭제
    app.lookup("dsMobileTime").clearData();
    app.lookup("dsOutReachTime").clearData();
    
    // 통합 인원수 설정
    setTotalCount();
    
    // 사이버 상담, 모바일 상담, 아웃리치 상담 컨테츠 컨텐츠 생성   
    drawCounsWorkTime();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear2(e){
    var comBtnSearch1 = e.control;
 
    util.DataMap.reset(app, "dmSearch");
    app.lookup("dmSearch").setValue("WORKYMD", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");
    
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search3(e){
    var comBtnSearch1 = e.control;
    
//        // 통합 인원수 설정
//    setTotalCount();
//    
//    // 사이버 상담, 모바일 상담, 아웃리치 상담 컨테츠 컨텐츠 생성   
//    drawCounsWorkTime();
//  
    doList();
    
}
