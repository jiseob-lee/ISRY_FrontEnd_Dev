/************************************************
 * @파일명 : drmgsCaseExcnDetail.clx
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 6. 18. 오전 11:45:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  -디자인: Kim MyeongHee 2022.6.20
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sCaseMngNo    = null;
var sCaseMngOdrno = null;


function callList(poData1, poData2){  
    var YNGBGS_SE_NO = app.getHostAppInstance().getHostAppInstance().lookup('dsDetailInfo').getRowData(0).YNGBGS_SE_NO;
    //app.getHostAppInstance().getHostAppInstance().lookup('dsDetailInfo').getRowData(0).YNGBGS_SE_NO ==> 02 : 학업중단숙려제청소년
        
    if(app.lookup('dsSearch').getRowCount() == 0){
        app.lookup('dsSearch').insertRow(0);
    }
    
    util.DataSet.setValue(app, "dsSearch", 0, "CASE_MNG_NO", poData1);
    util.DataSet.setValue(app, "dsSearch", 0, "CASE_MNG_ODRNO", poData2);
    util.DataSet.setValue(app, "dsSearch", 0, "YNGBGS_SE_NO", YNGBGS_SE_NO);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO", poData1);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", poData2);
    util.DataMap.setValue(app, "dmSearch", "YNGBGS_SE_NO", YNGBGS_SE_NO);
    
    if(!!YNGBGS_SE_NO && YNGBGS_SE_NO.indexOf('02')<0){
        app.lookup('grpData').enabled = false;
        app.lookup('grpData').visible = false;
        return true;        
    }
    app.lookup('grpData').enabled = true;
    app.lookup('grpData').visible = true;

    sCaseMngNo    = poData1;
    sCaseMngOdrno = poData2;
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
        }
    });
    util.Submit.send(app, "subOnload2", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
        }
    });
    util.Submit.send(app, "subOnload3", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
            if(app.lookup('dsOutcomeDetail').getRowCount() == 0){
                app.lookup('dsOutcomeDetail').insertRow(0);
            }
        }
    });
    

}
exports.callList = callList;

function chkVal(){
    var YNGBGS_SE_NO = app.getHostAppInstance().getHostAppInstance().lookup('dsDetailInfo').getRowData(0).YNGBGS_SE_NO;
    if(!!YNGBGS_SE_NO && YNGBGS_SE_NO.indexOf('02')<0){
        return true;
    }else{
        var dti1 = app.lookup('dti1').value;
        if(!!dti1){
            var cmb1 = app.lookup('cmb1').value;
            if(!cmb1){
                util.Msg.alert(app, "결과종료일자를 입력시 상담결과는 필수입니다.");
                return false;
            }
            var cmb2 = app.lookup('cmb2').value;
            if(!cmb2){
                util.Msg.alert(app, "결과종료일자를 입력시 종료이후지원은 필수입니다.");
                return false;
            }
        }
//        if (!util.validate(app, "dti1")){
//            return false;
//        }
//        if (!util.validate(app, "cmb1")){
//            return false;
//        }
//        if (!util.validate(app, "cmb2")){
//            return false;
//        }
    }
    return true;
}
exports.chkVal = chkVal;

