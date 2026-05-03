/************************************************
 * @파일명 : crtfissuSelectPop.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 11. 3. 오후 7:48:20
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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            
            doFilter();
            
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
 * 개별화(사례)관리 계획, 개별화(종결), 문제행동발생보고서, 심리평가보고서 목록에 출력 X
 */
function doFilter(args){
    var dsCrtfi = app.lookup("dsCrtfiSeCd");
    var authCd = util.Auth.getMenuInfo(app, "UNT_TASKWK_SE_CD");

    if (authCd == "U07" || authCd == "U08"){
//        console.log(authCd + " : " + JSON.stringify(dsCrtfi.getRowDataRanged()));
        dsCrtfi.setFilter("CMMNS_CD_VALUE == \"07\" || CMMNS_CD_VALUE == \"08\" ? true : false");               
    }else if(authCd == "U09" || authCd == "U10"){
//        console.log(authCd + " : " + JSON.stringify(dsCrtfi.getRowDataRanged()));
        dsCrtfi.setFilter("CMMNS_CD_VALUE == \"06\" || CMMNS_CD_VALUE == \"07\" || CMMNS_CD_VALUE == \"08\" || CMMNS_CD_VALUE == \"13\" ? true : false");
    }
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
    
    for(var i=0; i<app.lookup("dsCommParam").getRowCount(); i++) {
        app.lookup("dsCommParam").setValue(i, "UNIT_CODE", untTaskwk);
    }
    
    doList();
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    app.close(app.lookup("grd1").getSelectedRow().getRowData());
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    app.close();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var grd1 = e.control;
    app.close(app.lookup("grd1").getSelectedRow().getRowData());
}
