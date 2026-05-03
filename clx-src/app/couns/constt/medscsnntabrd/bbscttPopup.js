/************************************************
 * @파일명 : bbscttPopup.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 20. 오전 11:15:51
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek
 * - 디자인 : lee.sangtek 2022-06-09
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
                var cnt = util.DataSet.getRowCount(app, "dsList");
                var dsList = app.lookup("dsList");
                
                if (dsList.getRowCount() == 0) {
                    util.Msg.alert(app, "설문 결과가 없습니다.");
                    app.close();
                }
                app.lookup("optCntn1").putValue("1."+dsList.getValue(0, "QESITM_CN"));
                app.lookup("optCntn2").putValue("2."+dsList.getValue(1, "QESITM_CN"));
                app.lookup("optCntn3").putValue("3."+dsList.getValue(2, "QESITM_CN"));
                app.lookup("optCntn4").putValue("4."+dsList.getValue(3, "QESITM_CN"));
                app.lookup("optCntn5").putValue("5."+dsList.getValue(4, "QESITM_CN"));
                app.lookup("optCntn6").putValue("6."+dsList.getValue(5, "QESITM_CN"));
                app.lookup("optCntn7").putValue("7."+dsList.getValue(6, "QESITM_CN"));
                app.lookup("optCntn8").putValue("8."+dsList.getValue(7, "QESITM_CN"));
                app.lookup("optCntn9").putValue("9."+dsList.getValue(8, "QESITM_CN"));
                app.lookup("optCntn10").putValue("10."+dsList.getValue(9, "QESITM_CN"));
                app.lookup("optCntn11").putValue("11."+dsList.getValue(10, "QESITM_CN"));
                
                app.lookup("rdb1").putValue(dsList.getValue(0, "RSPNS_CN"));
                app.lookup("rdb22").putValue(dsList.getValue(1, "RSPNS_CN"));
                app.lookup("rdb3").putValue(dsList.getValue(2, "RSPNS_CN"));
                app.lookup("rdb4").putValue(dsList.getValue(3, "RSPNS_CN"));
                app.lookup("rdb5").putValue(dsList.getValue(4, "RSPNS_CN"));
                app.lookup("rdb6").putValue(dsList.getValue(5, "RSPNS_CN"));
                app.lookup("rdb7").putValue(dsList.getValue(6, "RSPNS_CN"));
                app.lookup("rdb8").putValue(dsList.getValue(7, "RSPNS_CN"));
                app.lookup("rdb9").putValue(dsList.getValue(8, "RSPNS_CN"));
                app.lookup("rdb10").putValue(dsList.getValue(9, "RSPNS_CN"));
                app.lookup("txaoptDscsnCn").putValue(dsList.getValue(10, "RSPNS_CN"));
                
                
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
//    app.lookup('rdb2').deleteAllItems();

    var voInitValue = app.getHostProperty("initValue");
    console.log("DDD voInitValue : ", voInitValue);
    if(voInitValue){
        
        util.DataMap.setValue(app, "dmSearch", "BBSCTT_ESNTAL_NO", voInitValue.BBSCTT_ESNTAL_NO);
        util.DataMap.setValue(app, "dmSearch", "BBSCTT_TYPE_SE_CD", voInitValue.BBSCTT_TYPE_SE_CD);
        
        doList();
    }
}

/*
 * "내담자 아이디" 아웃풋(optClienaIndvIdntfcNo)에서 value-change 이벤트 발생 시 호출.
 * Output의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onOptClienaIndvIdntfcNoValueChange(e){
    var optClienaIndvIdntfcNo = e.control;
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}
