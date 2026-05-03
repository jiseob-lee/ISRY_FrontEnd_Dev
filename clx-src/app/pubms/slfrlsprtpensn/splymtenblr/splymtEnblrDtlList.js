/************************************************
 * @파일명 : splymtEnblrDtlList.js
 * @프로그램명 :  
 * @작성자 : Baek.Gyu.Ha
 * @작성일자: 2023. 7. 31. 오후 4:22:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2023-08-30, Gyu.Ha.Baek] PRE 반영
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
//=================================================================================
// [Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){

}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");    
//    console.log("voInitValue ::: ", voInitValue)
    
    // 목록 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {
            
            if (voInitValue != null) {
                
                var gridRowData = voInitValue.gridRowData;
//                console.log("gridRowData ::: ", gridRowData);
                if(gridRowData != null){
                    
                    // 상세 화면 노출을 위한 DataMap 저장
                    app.lookup("dmSearch").build(gridRowData);
                    app.lookup("grp1").redraw();
                    
                    // 목록 조회
                    doList();
                    
                    // 청소년안전망시스템 그리드 하단 연월일 문자열 처리
                    var ISRY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT = gridRowData.ISRY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT;
                    if(!ValueUtil.isNull(ISRY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT) && Number(ISRY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT) > 0){                        
                        dayText(ISRY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT, "opt17");
                    }else{
                        app.lookup("opt17").value = "0일";    
                    }
                    
                    // 합산 시스템 그리드 하단 연월일 문자열 처리
                    var UNITY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT = gridRowData.UNITY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT;
                    if(!ValueUtil.isNull(UNITY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT) && Number(UNITY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT) > 0){                        
                        dayText(UNITY_PAST_YEARS3_ENTRNC_PRD_SUM_DAYCNT, "opt19");
                    }else{
                        app.lookup("opt19").value = "0일";
                    }
                    
                }
                
            }            
            
        }

    });
    
}

// 목록 조회
function doList(){
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        
        if(pbSuccess) {
//            console.log("dsList : ", app.lookup("dsList").getRowDataRanged());
//            console.log("dsSebList : ", app.lookup("dsSebList").getRowDataRanged());
        }
        
    });
}

// 날짜 계산 후 문자열 처리
function dayText(params, id){
    
    // 전체 일수를 365를 뺀 나머지 값
    var yearCalc = Number(params / 365);
    var monthDay, year, month, day = 0;
    
    // 1년이상 또는 1년 이하 계산                    
    if(yearCalc >= 1){
        // 365를 뺀 값이 1이 넘으면 추가 값이 있으므로 월 계산을 위해 저장
        year = String(yearCalc).substring(0, 1);
        monthDay = params % 365;
    }else{
        // 1년 미만인 경우 연을 계산하지않고 전부 월 계산 값에 넣는다.
        year = 0;
        monthDay = params;
    }
    
    // 남은 개월수 계산 및 남은 일자 계산
    var monthCalc = Number(monthDay / 30);
    if(monthCalc >= 1){                            
        month = String(monthCalc).substring(0, 1);
        day = monthDay % 30;                            
    }else{
        
        month = 0;
        day = monthDay;                            
    }
    
    // 문자열 생성
    var text = "";
    if(year > 0){
        text += year + "년";
    }
    
    if(month > 0){
        text += " " + month + "개월";
    }
    
    if(day > 0){
        text += " " + day + "일 (" + params + "일)";
    }
    
    /** @type cpr.controls.Output */
    var obj = app.lookup(id);
    obj.value = text;
    obj.redraw();
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}