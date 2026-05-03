/************************************************
 * @파일명 : linkOutsdRcptPrcsInsertPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 17. 오후 6:15:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var vData = voInitValue.data;
    var untTask = voInitValue.UNT_TASKWK_SE_CD;
    var dmTrmn = app.lookup("dmTrmn");
    var dsCaseTrmnList = app.lookup("dsCaseTrmnList");
    dsCaseTrmnList.addRowData(vData);
    dsCaseTrmnList.copyToDataMap(dmTrmn, 0);
    
    var grpFormLot = app.lookup("grp6").getLayout();
    if(untTask == "U07") {
        grpFormLot.setRowVisible(3, true);
    } else {
        grpFormLot.setRowVisible(3, false);
    }
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess){
        if(pbSuccess){
            var trmnSrngResultSeCd = dmTrmn.getValue("TRMN_SRNG_RESULT_SE_CD");
            console.log("trmnSrngResultSeCd = ", trmnSrngResultSeCd);
            if(trmnSrngResultSeCd == "01"){
                app.lookup("grpCaseTrmnAply").visible = true;
                app.lookup("grpCaseTrmnSrng").visible = false;
                util.Control.redraw(app, "grpCaseTrmnAply");
            } else {
                app.lookup("grpCaseTrmnAply").visible = false;
                app.lookup("grpCaseTrmnSrng").visible = true;
                util.Control.redraw(app, "grpCaseTrmnSrng");
            }
        }
    });
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;

    app.close();
}
